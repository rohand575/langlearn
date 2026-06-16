import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma';
import { requireAuth } from '../auth';
import { loadUser, UserRequest } from '../middleware';
import { applyLessonCompletion } from '../services/gamification';
import { userPublic } from '../lib/serialize';

export const lessonRouter = Router();
lessonRouter.use(requireAuth, loadUser);

// Fetch a lesson and its exercises (exercise payloads parsed from JSON).
lessonRouter.get('/lessons/:id', async (req: UserRequest, res, next) => {
  try {
    const lesson = await prisma.lesson.findUnique({
      where: { id: req.params.id },
      include: {
        exercises: { orderBy: { order: 'asc' } },
        skill: { select: { id: true, title: true, tip: true, unit: { select: { color: true, icon: true, title: true } } } },
      },
    });
    if (!lesson) return res.status(404).json({ error: 'Lesson not found.' });
    res.json({
      lesson: {
        id: lesson.id,
        title: lesson.title,
        xp: lesson.xp,
        skill: lesson.skill,
        exercises: lesson.exercises.map((e) => ({ id: e.id, order: e.order, type: e.type, ...JSON.parse(e.data) })),
      },
    });
  } catch (err) {
    next(err);
  }
});

const completeSchema = z.object({
  correct: z.number().int().min(0),
  total: z.number().int().min(1),
  wrong: z.number().int().min(0).optional(),
});

// Submit lesson results; applies XP/streak/hearts/gems, schedules vocab for SRS.
lessonRouter.post('/lessons/:id/complete', async (req: UserRequest, res, next) => {
  try {
    const parsed = completeSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid lesson result.' });
    const { correct, total } = parsed.data;
    const wrong = parsed.data.wrong ?? Math.max(0, total - correct);

    const lesson = await prisma.lesson.findUnique({
      where: { id: req.params.id },
      include: { skill: { include: { words: { select: { id: true } } } } },
    });
    if (!lesson) return res.status(404).json({ error: 'Lesson not found.' });

    const user = req.user!;
    const accuracy = Math.max(0, Math.min(1, correct / total));
    const score = Math.round(accuracy * 100);

    const result = applyLessonCompletion(user, { baseXp: lesson.xp, accuracy, heartsLost: wrong });

    const prev = await prisma.lessonProgress.findUnique({
      where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
    });
    const firstCompletion = !prev?.completed;

    const [updatedUser] = await prisma.$transaction([
      prisma.user.update({ where: { id: user.id }, data: result.patch }),
      prisma.lessonProgress.upsert({
        where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
        create: {
          userId: user.id,
          lessonId: lesson.id,
          completed: true,
          bestScore: score,
          timesCompleted: 1,
          lastCompletedAt: new Date(),
        },
        update: {
          completed: true,
          bestScore: Math.max(prev?.bestScore ?? 0, score),
          timesCompleted: { increment: 1 },
          lastCompletedAt: new Date(),
        },
      }),
    ]);

    // Schedule this skill's vocabulary into the SRS (available to review immediately).
    if (lesson.skill.words.length > 0) {
      await prisma.$transaction(
        lesson.skill.words.map((w) =>
          prisma.reviewCard.upsert({
            where: { userId_wordId: { userId: user.id, wordId: w.id } },
            create: { userId: user.id, wordId: w.id, dueDate: new Date() },
            update: {},
          })
        )
      );
    }

    res.json({
      user: userPublic(updatedUser),
      rewards: {
        xp: result.xpEarned,
        gems: result.gemsEarned,
        score,
        accuracy,
        streakIncreased: result.streakIncreased,
        goalMet: result.goalMet,
        leveledUp: result.leveledUp,
        firstCompletion,
      },
    });
  } catch (err) {
    next(err);
  }
});
