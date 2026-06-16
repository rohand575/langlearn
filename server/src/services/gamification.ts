import type { User, Prisma } from '@prisma/client';
import { dayStr, daysBetween, mondayOf } from '../lib/time';
import { LEAGUES } from '../lib/leagues';

export const MAX_HEARTS = 5;
export const HEART_REGEN_MINUTES = 30; // one heart restored every 30 minutes
export const HEART_REFILL_COST = 350; // gems for a full refill
export const STREAK_FREEZE_COST = 200; // gems per freeze
export const MAX_FREEZES = 2;

// League roll thresholds (weekly XP) for the simulated competition.
const PROMOTE_AT = 250;
const DEMOTE_BELOW = 60;

type Patch = Prisma.UserUpdateInput;

/** Compute how many hearts the user has right now given time-based regeneration. */
export function currentHearts(user: User): { hearts: number; heartsUpdatedAt: Date } {
  if (user.hearts >= MAX_HEARTS) {
    return { hearts: user.hearts, heartsUpdatedAt: user.heartsUpdatedAt };
  }
  const elapsedMin = (Date.now() - new Date(user.heartsUpdatedAt).getTime()) / 60000;
  const regen = Math.floor(elapsedMin / HEART_REGEN_MINUTES);
  if (regen <= 0) return { hearts: user.hearts, heartsUpdatedAt: user.heartsUpdatedAt };
  const hearts = Math.min(MAX_HEARTS, user.hearts + regen);
  // Advance the timestamp by the consumed regen windows (keep remainder).
  const consumedMs = regen * HEART_REGEN_MINUTES * 60000;
  const heartsUpdatedAt =
    hearts >= MAX_HEARTS ? new Date() : new Date(new Date(user.heartsUpdatedAt).getTime() + consumedMs);
  return { hearts, heartsUpdatedAt };
}

/**
 * Roll daily counters, weekly league counters, and heart regen. Returns a patch
 * of fields that changed so the caller can persist + reflect them.
 */
export function syncUser(user: User): { patch: Patch; user: User } {
  const patch: Patch = {};
  const next = { ...user };
  const today = dayStr();

  // Heart regen
  const hr = currentHearts(user);
  if (hr.hearts !== user.hearts) {
    patch.hearts = hr.hearts;
    patch.heartsUpdatedAt = hr.heartsUpdatedAt;
    next.hearts = hr.hearts;
    next.heartsUpdatedAt = hr.heartsUpdatedAt;
  }

  // Daily XP rollover
  if (user.dailyXpDate !== today) {
    patch.dailyXp = 0;
    patch.dailyXpDate = today;
    next.dailyXp = 0;
    next.dailyXpDate = today;
  }

  // Streak expiry: if more than one full day has passed since last credit and we
  // can't cover it, the streak is broken (reflected lazily on next sync).
  if (user.lastActiveDate) {
    const gap = daysBetween(user.lastActiveDate, today);
    if (gap >= 2) {
      const coverable = gap === 2 && user.freezeCount > 0;
      if (coverable) {
        patch.freezeCount = user.freezeCount - 1;
        next.freezeCount = user.freezeCount - 1;
        // Streak preserved; lastActiveDate stays until next activity credits it.
      } else if (user.streak !== 0) {
        patch.streak = 0;
        next.streak = 0;
      }
    }
  }

  // Weekly league rollover (promotion / demotion simulation)
  const monday = mondayOf(today);
  if (user.weekStart !== monday) {
    let tier = user.leagueTier;
    if (user.weekStart) {
      if (user.weeklyXp >= PROMOTE_AT) tier = Math.min(LEAGUES.length - 1, tier + 1);
      else if (user.weeklyXp < DEMOTE_BELOW) tier = Math.max(0, tier - 1);
    }
    patch.weeklyXp = 0;
    patch.weekStart = monday;
    patch.leagueTier = tier;
    next.weeklyXp = 0;
    next.weekStart = monday;
    next.leagueTier = tier;
  }

  return { patch, user: next };
}

export interface CompletionResult {
  patch: Patch;
  xpEarned: number;
  gemsEarned: number;
  streakIncreased: boolean;
  goalMet: boolean;
  leveledUp: boolean;
}

/**
 * Apply the effects of completing a lesson. `user` should already be synced.
 * `accuracy` is 0..1, `heartsLost` is how many wrong answers cost a heart.
 */
export function applyLessonCompletion(
  user: User,
  opts: { baseXp: number; accuracy: number; heartsLost: number; isReview?: boolean }
): CompletionResult {
  const today = dayStr();
  const patch: Patch = {};

  // XP: base + accuracy bonus (+5 for a flawless lesson).
  const perfectBonus = opts.accuracy >= 1 ? 5 : 0;
  const xpEarned = Math.max(1, Math.round(opts.baseXp) + perfectBonus);
  const gemsEarned = opts.isReview ? 1 : 2 + (opts.accuracy >= 1 ? 1 : 0);

  const prevLevel = levelForXp(user.xp);
  const newXp = user.xp + xpEarned;
  patch.xp = newXp;
  patch.weeklyXp = user.weeklyXp + xpEarned;
  patch.gems = user.gems + gemsEarned;

  // Daily goal + streak
  const dailyXp = (user.dailyXpDate === today ? user.dailyXp : 0) + xpEarned;
  patch.dailyXp = dailyXp;
  patch.dailyXpDate = today;
  const goalMet = dailyXp >= user.dailyGoalXp;

  let streakIncreased = false;
  if (goalMet && user.lastActiveDate !== today) {
    const gap = user.lastActiveDate ? daysBetween(user.lastActiveDate, today) : 999;
    let streak: number;
    if (gap === 1 || gap === 0) streak = user.streak + 1;
    else if (gap === 2 && user.freezeCount > 0) {
      streak = user.streak + 1;
      patch.freezeCount = user.freezeCount - 1;
    } else streak = 1;
    patch.streak = streak;
    patch.lastActiveDate = today;
    if (streak > user.longestStreak) patch.longestStreak = streak;
    streakIncreased = streak > user.streak;
  }

  // Hearts: lose one per wrong answer (floored at 0). Reviews don't cost hearts.
  if (!opts.isReview && opts.heartsLost > 0) {
    const hearts = Math.max(0, user.hearts - opts.heartsLost);
    patch.hearts = hearts;
    if (user.hearts >= MAX_HEARTS && hearts < MAX_HEARTS) patch.heartsUpdatedAt = new Date();
  }

  const leveledUp = levelForXp(newXp) > prevLevel;

  return { patch, xpEarned, gemsEarned, streakIncreased, goalMet, leveledUp };
}

/** A simple XP-based level curve for the profile ring. */
export function levelForXp(xp: number): number {
  // Levels get progressively longer: level n needs 50 * n * (n+1) / 2 cumulative XP.
  let level = 1;
  while (xp >= xpForLevel(level + 1)) level++;
  return level;
}

export function xpForLevel(level: number): number {
  return 50 * ((level - 1) * level) / 2;
}
