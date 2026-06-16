import { Router } from 'express';
import { prisma } from '../prisma';
import { requireAuth } from '../auth';
import { loadUser, UserRequest } from '../middleware';
import { leagueAt, LEAGUES } from '../lib/leagues';

export const leaderboardRouter = Router();
leaderboardRouter.use(requireAuth, loadUser);

leaderboardRouter.get('/leaderboard', async (req: UserRequest, res, next) => {
  try {
    const me = req.user!;
    const bots = await prisma.user.findMany({
      where: { isBot: true, leagueTier: me.leagueTier },
      select: { id: true, displayName: true, weeklyXp: true, avatarSeed: true },
      take: 40,
    });

    const cohort = [
      ...bots.map((b) => ({ ...b, isMe: false })),
      { id: me.id, displayName: me.displayName, weeklyXp: me.weeklyXp, avatarSeed: me.avatarSeed, isMe: true },
    ];
    cohort.sort((a, b) => b.weeklyXp - a.weeklyXp || a.displayName.localeCompare(b.displayName));

    const entries = cohort.slice(0, 30).map((e, i) => ({ ...e, rank: i + 1 }));
    const tier = me.leagueTier;

    res.json({
      league: { tier, ...leagueAt(tier) },
      nextLeague: tier < LEAGUES.length - 1 ? leagueAt(tier + 1) : null,
      prevLeague: tier > 0 ? leagueAt(tier - 1) : null,
      promoteCount: tier < LEAGUES.length - 1 ? 7 : 0,
      demoteCount: tier > 0 ? 5 : 0,
      entries,
    });
  } catch (err) {
    next(err);
  }
});
