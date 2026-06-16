import { Router } from 'express';
import { prisma } from '../prisma';
import { requireAuth } from '../auth';
import { loadUser, UserRequest } from '../middleware';
import { getUserStats, getAchievementsForUser } from '../services/achievements';

export const profileRouter = Router();
profileRouter.use(requireAuth, loadUser);

profileRouter.get('/achievements', async (req: UserRequest, res, next) => {
  try {
    res.json({ achievements: await getAchievementsForUser(req.userId!) });
  } catch (err) {
    next(err);
  }
});

profileRouter.get('/stats', async (req: UserRequest, res, next) => {
  try {
    const [stats, totals, reviewDue] = await Promise.all([
      getUserStats(req.userId!),
      Promise.all([prisma.unit.count(), prisma.skill.count(), prisma.lesson.count(), prisma.word.count()]),
      prisma.reviewCard.count({ where: { userId: req.userId!, dueDate: { lte: new Date() } } }),
    ]);
    const [unitsTotal, skillsTotal, lessonsTotal, wordsTotal] = totals;
    res.json({
      stats,
      totals: { unitsTotal, skillsTotal, lessonsTotal, wordsTotal },
      reviewDue,
    });
  } catch (err) {
    next(err);
  }
});
