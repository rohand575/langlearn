import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../prisma';
import { signToken } from '../auth';
import { userPublic } from '../lib/serialize';
import { mondayOf } from '../lib/time';

export const authRouter = Router();

const credentials = z.object({
  email: z.string().email().max(120),
  password: z.string().min(6).max(100),
});

authRouter.post('/register', async (req, res, next) => {
  try {
    const parsed = credentials.extend({ displayName: z.string().min(1).max(40) }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
    const { email, password, displayName } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existing) return res.status(409).json({ error: 'An account with that email already exists.' });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        passwordHash,
        displayName,
        weekStart: mondayOf(),
        leagueTier: 0,
      },
    });
    return res.status(201).json({ token: signToken(user.id), user: userPublic(user) });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const parsed = credentials.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid email or password format.' });
    const { email, password } = parsed.data;

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user) return res.status(401).json({ error: 'Incorrect email or password.' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Incorrect email or password.' });

    return res.json({ token: signToken(user.id), user: userPublic(user) });
  } catch (err) {
    next(err);
  }
});
