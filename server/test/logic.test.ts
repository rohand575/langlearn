/**
 * Pure-logic tests for Fuchs gamification + spaced repetition.
 * Run with: npm test  (uses tsx; no database/Prisma engine required —
 * the @prisma/client imports in the tested modules are type-only and erased.)
 */
import type { User } from '@prisma/client';
import {
  currentHearts, levelForXp, xpForLevel, applyLessonCompletion, syncUser,
} from '../src/services/gamification';
import { sm2, qualityFrom } from '../src/services/srs';
import { dayStr, addDays, daysBetween, mondayOf } from '../src/lib/time';
import { leagueAt, LEAGUES } from '../src/lib/leagues';

let passed = 0;
let failed = 0;
function ok(name: string, cond: boolean, extra = '') {
  if (cond) { passed++; console.log(`  ✓ ${name}`); }
  else { failed++; console.error(`  ✗ ${name} ${extra}`); }
}
function approx(a: number, b: number, eps = 0.001) { return Math.abs(a - b) < eps; }

function baseUser(over: Partial<User> = {}): User {
  return {
    id: 'u1', email: 'a@b.c', passwordHash: 'x', displayName: 'Test', avatarSeed: 'fox',
    createdAt: new Date(), xp: 0, weeklyXp: 0, gems: 100, hearts: 5, heartsUpdatedAt: new Date(),
    streak: 0, longestStreak: 0, lastActiveDate: null, freezeCount: 0, dailyGoalXp: 30,
    dailyXp: 0, dailyXpDate: null, leagueTier: 0, weekStart: mondayOf(), soundEnabled: true,
    theme: 'system', reducedMotion: false, isBot: false, ...over,
  } as User;
}

console.log('\n⏱  time helpers');
ok('dayStr format', /^\d{4}-\d{2}-\d{2}$/.test(dayStr()));
ok('addDays +1', daysBetween(dayStr(), addDays(dayStr(), 1)) === 1);
ok('daysBetween negative', daysBetween(addDays(dayStr(), 5), dayStr()) === -5);
ok('mondayOf is a Monday', new Date(mondayOf() + 'T00:00:00').getDay() === 1);

console.log('\n🏆  leagues');
ok('leagueAt(0) Bronze', leagueAt(0).name === 'Bronze');
ok('leagueAt clamps high', leagueAt(99).name === LEAGUES[LEAGUES.length - 1].name);
ok('leagueAt clamps low', leagueAt(-5).name === 'Bronze');

console.log('\n❤️  hearts regen');
{
  const u = baseUser({ hearts: 2, heartsUpdatedAt: new Date(Date.now() - 70 * 60000) });
  const r = currentHearts(u);
  ok('2 hearts + 70min => 4', r.hearts === 4, `got ${r.hearts}`);
  const full = baseUser({ hearts: 5 });
  ok('full hearts unchanged', currentHearts(full).hearts === 5);
}

console.log('\n📈  level curve');
ok('xpForLevel(1)=0', xpForLevel(1) === 0);
ok('xpForLevel(2)=50', xpForLevel(2) === 50);
ok('xpForLevel(3)=150', xpForLevel(3) === 150);
ok('levelForXp(0)=1', levelForXp(0) === 1);
ok('levelForXp(50)=2', levelForXp(50) === 2);
ok('levelForXp(150)=3', levelForXp(150) === 3);
ok('levelForXp(149)=2', levelForXp(149) === 2);

console.log('\n🎮  lesson completion');
{
  const yesterday = addDays(dayStr(), -1);
  const u = baseUser({ xp: 100, weeklyXp: 40, gems: 20, dailyXp: 20, dailyXpDate: dayStr(), streak: 4, longestStreak: 4, lastActiveDate: yesterday });
  const r = applyLessonCompletion(u, { baseXp: 10, accuracy: 1, heartsLost: 0 });
  ok('xpEarned = 15 (10 + perfect bonus)', r.xpEarned === 15, `got ${r.xpEarned}`);
  ok('gemsEarned = 3', r.gemsEarned === 3, `got ${r.gemsEarned}`);
  ok('goal met', r.goalMet === true);
  ok('streak increased to 5', r.patch.streak === 5, `got ${r.patch.streak}`);
  ok('streakIncreased flag', r.streakIncreased === true);
  ok('xp patched to 115', r.patch.xp === 115, `got ${r.patch.xp}`);
  ok('weeklyXp patched to 55', r.patch.weeklyXp === 55, `got ${r.patch.weeklyXp}`);
}
{
  const u = baseUser({ hearts: 5 });
  const r = applyLessonCompletion(u, { baseXp: 10, accuracy: 0.5, heartsLost: 2 });
  ok('hearts lost => 3', r.patch.hearts === 3, `got ${r.patch.hearts}`);
  ok('no perfect bonus', r.xpEarned === 10, `got ${r.xpEarned}`);
}
{
  const u = baseUser({ xp: 40 });
  const r = applyLessonCompletion(u, { baseXp: 20, accuracy: 1, heartsLost: 0 });
  ok('level up detected (40 -> 65 XP crosses 50)', r.leveledUp === true);
}

console.log('\n🔁  sync (daily/weekly/streak rollover)');
{
  const u = baseUser({
    hearts: 5, dailyXp: 99, dailyXpDate: '2000-01-01',
    lastActiveDate: addDays(dayStr(), -3), streak: 7,
    weekStart: mondayOf(addDays(dayStr(), -14)), weeklyXp: 300, leagueTier: 2,
  });
  const { patch } = syncUser(u);
  ok('daily XP reset', patch.dailyXp === 0);
  ok('streak broken (gap>=2, no freeze)', patch.streak === 0, `got ${patch.streak}`);
  ok('promoted on high weekly XP', patch.leagueTier === 3, `got ${patch.leagueTier}`);
  ok('weekly XP reset', patch.weeklyXp === 0);
}
{
  const u = baseUser({ hearts: 5, lastActiveDate: addDays(dayStr(), -2), streak: 9, freezeCount: 1 });
  const { patch } = syncUser(u);
  ok('freeze consumed covers 1 missed day', patch.freezeCount === 0, `got ${patch.freezeCount}`);
  ok('streak preserved by freeze', patch.streak === undefined);
}

console.log('\n🧠  SM-2 spaced repetition');
{
  let r = sm2({ easeFactor: 2.5, intervalDays: 0, repetitions: 0 }, qualityFrom(true, false));
  ok('first pass interval 1', r.intervalDays === 1);
  ok('rep -> 1', r.repetitions === 1);
  ok('ease 2.5 -> 2.6', approx(r.easeFactor, 2.6), `got ${r.easeFactor}`);

  r = sm2({ easeFactor: 2.6, intervalDays: 1, repetitions: 1 }, 5);
  ok('second pass interval 6', r.intervalDays === 6);

  r = sm2({ easeFactor: 2.7, intervalDays: 6, repetitions: 2 }, 5);
  ok('third pass interval round(6*2.7)=16', r.intervalDays === 16, `got ${r.intervalDays}`);

  r = sm2({ easeFactor: 2.7, intervalDays: 16, repetitions: 3 }, qualityFrom(false, false));
  ok('lapse resets reps', r.repetitions === 0);
  ok('lapse interval 1', r.intervalDays === 1);
  ok('lapse lowers ease ~2.16', approx(r.easeFactor, 2.16, 0.01), `got ${r.easeFactor}`);

  ok('quality correct/easy = 5', qualityFrom(true, false) === 5);
  ok('quality correct/hard = 3', qualityFrom(true, true) === 3);
  ok('quality wrong = 1', qualityFrom(false, false) === 1);
  ok('ease never below 1.3', sm2({ easeFactor: 1.3, intervalDays: 1, repetitions: 5 }, 0).easeFactor >= 1.3);
}

console.log(`\n${failed === 0 ? '✅' : '❌'}  ${passed} passed, ${failed} failed\n`);
process.exit(failed === 0 ? 0 : 1);
