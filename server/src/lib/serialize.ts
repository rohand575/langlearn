import type { User } from '@prisma/client';
import { levelForXp, xpForLevel, currentHearts, MAX_HEARTS, HEART_REGEN_MINUTES } from '../services/gamification';
import { leagueAt } from './leagues';

export function userPublic(user: User) {
  const level = levelForXp(user.xp);
  const hearts = currentHearts(user);
  const minutesToNextHeart =
    hearts.hearts >= MAX_HEARTS
      ? 0
      : Math.max(
          0,
          Math.ceil(
            HEART_REGEN_MINUTES - (Date.now() - new Date(hearts.heartsUpdatedAt).getTime()) / 60000
          )
        );

  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    avatarSeed: user.avatarSeed,
    createdAt: user.createdAt,
    xp: user.xp,
    weeklyXp: user.weeklyXp,
    gems: user.gems,
    hearts: hearts.hearts,
    maxHearts: MAX_HEARTS,
    minutesToNextHeart,
    streak: user.streak,
    longestStreak: user.longestStreak,
    lastActiveDate: user.lastActiveDate,
    freezeCount: user.freezeCount,
    dailyGoalXp: user.dailyGoalXp,
    dailyXp: user.dailyXpDate ? user.dailyXp : 0,
    level,
    levelFloorXp: xpForLevel(level),
    levelCeilXp: xpForLevel(level + 1),
    league: { tier: user.leagueTier, ...leagueAt(user.leagueTier) },
    settings: {
      soundEnabled: user.soundEnabled,
      theme: user.theme,
      reducedMotion: user.reducedMotion,
    },
  };
}
