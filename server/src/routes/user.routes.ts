import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma';
import { requireAuth } from '../auth';
import { loadUser, UserRequest } from '../middleware';
import { userPublic } from '../lib/serialize';
import {
  MAX_HEARTS,
  HEART_REFILL_COST,
  STREAK_FREEZE_COST,
  MAX_FREEZES,
  currentHearts,
} from '../services/gamification';

export const userRouter = Router();
userRouter.use(requireAuth, loadUser);

userRouter.get('/me', (req: UserRequest, res) => {
  res.json({ user: userPublic(req.user!) });
});

const settingsSchema = z.object({
  soundEnabled: z.boolean().optional(),
  theme: z.enum(['system', 'light', 'dark']).optional(),
  reducedMotion: z.boolean().optional(),
  displayName: z.string().min(1).max(40).optional(),
  avatarSeed: z.string().min(1).max(40).optional(),
});

userRouter.patch('/me/settings', async (req: UserRequest, res, next) => {
  try {
    const parsed = settingsSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid settings.' });
    const user = await prisma.user.update({ where: { id: req.userId! }, data: parsed.data });
    res.json({ user: userPublic(user) });
  } catch (err) {
    next(err);
  }
});

userRouter.patch('/me/goal', async (req: UserRequest, res, next) => {
  try {
    const parsed = z.object({ dailyGoalXp: z.number().int().min(10).max(100) }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Daily goal must be between 10 and 100 XP.' });
    const user = await prisma.user.update({
      where: { id: req.userId! },
      data: { dailyGoalXp: parsed.data.dailyGoalXp },
    });
    res.json({ user: userPublic(user) });
  } catch (err) {
    next(err);
  }
});

userRouter.post('/me/hearts/refill', async (req: UserRequest, res, next) => {
  try {
    const u = req.user!;
    const hearts = currentHearts(u).hearts;
    if (hearts >= MAX_HEARTS) return res.status(400).json({ error: 'Your hearts are already full.' });
    if (u.gems < HEART_REFILL_COST)
      return res.status(400).json({ error: `You need ${HEART_REFILL_COST} gems to refill hearts.` });
    const user = await prisma.user.update({
      where: { id: u.id },
      data: { gems: u.gems - HEART_REFILL_COST, hearts: MAX_HEARTS, heartsUpdatedAt: new Date() },
    });
    res.json({ user: userPublic(user) });
  } catch (err) {
    next(err);
  }
});

userRouter.post('/me/freeze/buy', async (req: UserRequest, res, next) => {
  try {
    const u = req.user!;
    if (u.freezeCount >= MAX_FREEZES)
      return res.status(400).json({ error: `You can hold at most ${MAX_FREEZES} streak freezes.` });
    if (u.gems < STREAK_FREEZE_COST)
      return res.status(400).json({ error: `You need ${STREAK_FREEZE_COST} gems for a streak freeze.` });
    const user = await prisma.user.update({
      where: { id: u.id },
      data: { gems: u.gems - STREAK_FREEZE_COST, freezeCount: u.freezeCount + 1 },
    });
    res.json({ user: userPublic(user) });
  } catch (err) {
    next(err);
  }
});
