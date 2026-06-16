import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma';
import { requireAuth } from '../auth';
import { loadUser, UserRequest } from '../middleware';
import { sm2, qualityFrom } from '../services/srs';
import { applyLessonCompletion } from '../services/gamification';
import { userPublic } from '../lib/serialize';

export const reviewRouter = Router();
reviewRouter.use(requireAuth, loadUser);

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Due review cards rendered as quick recall exercises.
reviewRouter.get('/review', async (req: UserRequest, res, next) => {
  try {
    const userId = req.userId!;
    const now = new Date();
    const [due, totalCards, pool] = await Promise.all([
      prisma.reviewCard.findMany({
        where: { userId, dueDate: { lte: now } },
        include: { word: true },
        orderBy: { dueDate: 'asc' },
        take: 20,
      }),
      prisma.reviewCard.count({ where: { userId } }),
      prisma.word.findMany({ select: { en: true }, take: 400 }),
    ]);

    const allEn = Array.from(new Set(pool.map((w) => w.en)));
    const items = due.map((c) => {
      const distractors = shuffle(allEn.filter((e) => e !== c.word.en)).slice(0, 3);
      return {
        cardId: c.id,
        de: c.word.de,
        en: c.word.en,
        gender: c.word.gender,
        pos: c.word.pos,
        options: shuffle([c.word.en, ...distractors]),
        repetitions: c.repetitions,
      };
    });

    const nextDue = await prisma.reviewCard.findFirst({
      where: { userId, dueDate: { gt: now } },
      orderBy: { dueDate: 'asc' },
      select: { dueDate: true },
    });

    res.json({ items, dueCount: items.length, totalCards, nextDue: nextDue?.dueDate ?? null });
  } catch (err) {
    next(err);
  }
});

const submitSchema = z.object({
  results: z
    .array(z.object({ cardId: z.string(), correct: z.boolean(), hard: z.boolean().optional() }))
    .min(1)
    .max(50),
});

reviewRouter.post('/review/submit', async (req: UserRequest, res, next) => {
  try {
    const parsed = submitSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid review submission.' });
    const { results } = parsed.data;

    const cards = await prisma.reviewCard.findMany({
      where: { id: { in: results.map((r) => r.cardId) }, userId: req.userId! },
    });
    const cardMap = new Map(cards.map((c) => [c.id, c]));

    let correctCount = 0;
    const updates = [];
    for (const r of results) {
      const card = cardMap.get(r.cardId);
      if (!card) continue;
      if (r.correct) correctCount++;
      const upd = sm2(card, qualityFrom(r.correct, r.hard ?? false));
      updates.push(prisma.reviewCard.update({ where: { id: card.id }, data: upd }));
    }
    await prisma.$transaction(updates);

    const total = results.length;
    const accuracy = total ? correctCount / total : 0;
    const result = applyLessonCompletion(req.user!, {
      baseXp: correctCount * 2,
      accuracy,
      heartsLost: 0,
      isReview: true,
    });
    const updatedUser = await prisma.user.update({ where: { id: req.userId! }, data: result.patch });

    res.json({
      user: userPublic(updatedUser),
      rewards: { xp: result.xpEarned, gems: result.gemsEarned, correct: correctCount, total, accuracy },
    });
  } catch (err) {
    next(err);
  }
});
