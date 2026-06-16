import { Router } from 'express';
import { prisma } from '../prisma';
import { requireAuth } from '../auth';
import { loadUser, UserRequest } from '../middleware';

export const courseRouter = Router();
courseRouter.use(requireAuth, loadUser);

// Full course tree with the user's progress + unlock state overlaid.
courseRouter.get('/course', async (req: UserRequest, res, next) => {
  try {
    const userId = req.userId!;
    const [course, units, progressRows] = await Promise.all([
      prisma.course.findFirst(),
      prisma.unit.findMany({
        orderBy: { order: 'asc' },
        include: {
          skills: {
            orderBy: { order: 'asc' },
            include: { lessons: { orderBy: { order: 'asc' }, select: { id: true, order: true, title: true, xp: true } } },
          },
        },
      }),
      prisma.lessonProgress.findMany({ where: { userId } }),
    ]);

    const pmap = new Map(progressRows.map((p) => [p.lessonId, p]));
    let prevSkillCompleted = true; // the very first skill is always unlocked

    const unitsOut = units.map((unit) => {
      let unitTotal = 0;
      let unitDone = 0;

      const skills = unit.skills.map((skill) => {
        const skillUnlocked = prevSkillCompleted;
        let prevLessonCompleted = true;
        let lessonsDone = 0;

        const lessons = skill.lessons.map((lesson, idx) => {
          const p = pmap.get(lesson.id);
          const completed = !!p?.completed;
          const unlocked = skillUnlocked && (idx === 0 || prevLessonCompleted);
          prevLessonCompleted = completed;
          if (completed) lessonsDone++;
          return {
            id: lesson.id,
            order: lesson.order,
            title: lesson.title,
            xp: lesson.xp,
            completed,
            bestScore: p?.bestScore ?? 0,
            unlocked,
          };
        });

        const skillCompleted = lessons.length > 0 && lessons.every((l) => l.completed);
        prevSkillCompleted = skillCompleted;
        unitTotal += lessons.length;
        unitDone += lessonsDone;

        return {
          id: skill.id,
          order: skill.order,
          title: skill.title,
          unlocked: skillUnlocked,
          completed: skillCompleted,
          lessonsTotal: lessons.length,
          lessonsCompleted: lessonsDone,
          crown: skillCompleted ? 1 : 0,
          lessons,
        };
      });

      return {
        id: unit.id,
        level: unit.level,
        order: unit.order,
        title: unit.title,
        subtitle: unit.subtitle,
        description: unit.description,
        color: unit.color,
        icon: unit.icon,
        lessonsTotal: unitTotal,
        lessonsCompleted: unitDone,
        completed: unitTotal > 0 && unitDone === unitTotal,
        skills,
      };
    });

    res.json({ course, units: unitsOut });
  } catch (err) {
    next(err);
  }
});

// Skill detail — grammar tip + vocabulary list.
courseRouter.get('/skills/:id', async (req: UserRequest, res, next) => {
  try {
    const skill = await prisma.skill.findUnique({
      where: { id: req.params.id },
      include: {
        words: { select: { id: true, de: true, en: true, pos: true, gender: true } },
        lessons: { orderBy: { order: 'asc' }, select: { id: true, order: true, title: true, xp: true } },
        unit: { select: { id: true, title: true, color: true, icon: true, level: true } },
      },
    });
    if (!skill) return res.status(404).json({ error: 'Skill not found.' });
    res.json({ skill });
  } catch (err) {
    next(err);
  }
});
