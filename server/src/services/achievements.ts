import { prisma } from '../prisma';

export interface UserStats {
  totalXp: number;
  streak: number;
  longestStreak: number;
  gems: number;
  lessonsCompleted: number;
  unitsCompleted: number;
  perfectLessons: number;
  wordsLearned: number;
}

export async function getUserStats(userId: string): Promise<UserStats> {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });

  const [lessonsCompleted, perfectLessons, wordsLearned, completedProgress, units] = await Promise.all([
    prisma.lessonProgress.count({ where: { userId, completed: true } }),
    prisma.lessonProgress.count({ where: { userId, bestScore: 100 } }),
    prisma.reviewCard.count({ where: { userId } }),
    prisma.lessonProgress.findMany({
      where: { userId, completed: true },
      select: { lessonId: true },
    }),
    prisma.unit.findMany({ include: { skills: { include: { lessons: { select: { id: true } } } } } }),
  ]);

  const done = new Set(completedProgress.map((p) => p.lessonId));
  let unitsCompleted = 0;
  for (const u of units) {
    const lessonIds = u.skills.flatMap((s) => s.lessons.map((l) => l.id));
    if (lessonIds.length > 0 && lessonIds.every((id) => done.has(id))) unitsCompleted++;
  }

  return {
    totalXp: user.xp,
    streak: user.streak,
    longestStreak: user.longestStreak,
    gems: user.gems,
    lessonsCompleted,
    unitsCompleted,
    perfectLessons,
    wordsLearned,
  };
}

export async function getAchievementsForUser(userId: string) {
  const [defs, stats] = await Promise.all([
    prisma.achievement.findMany({ orderBy: { order: 'asc' } }),
    getUserStats(userId),
  ]);

  return defs.map((a) => {
    const value = (stats as any)[a.metric] ?? 0;
    const progress = Math.min(value, a.threshold);
    return {
      id: a.id,
      code: a.code,
      title: a.title,
      description: a.description,
      icon: a.icon,
      color: a.color,
      metric: a.metric,
      threshold: a.threshold,
      progress,
      value,
      unlocked: value >= a.threshold,
      percent: Math.min(100, Math.round((value / a.threshold) * 100)),
    };
  });
}
