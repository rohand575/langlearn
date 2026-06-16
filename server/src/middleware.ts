import { Response, NextFunction } from 'express';
import type { User } from '@prisma/client';
import { AuthedRequest } from './auth';
import { prisma } from './prisma';
import { syncUser } from './services/gamification';

export interface UserRequest extends AuthedRequest {
  user?: User;
}

/** Loads the authenticated user, applies lazy daily/weekly/heart sync, attaches req.user. */
export async function loadUser(req: UserRequest, res: Response, next: NextFunction) {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.userId! } });
    if (!user) return res.status(401).json({ error: 'User not found' });
    const { patch, user: synced } = syncUser(user);
    if (Object.keys(patch).length > 0) {
      await prisma.user.update({ where: { id: user.id }, data: patch });
    }
    req.user = synced;
    next();
  } catch (err) {
    next(err);
  }
}
