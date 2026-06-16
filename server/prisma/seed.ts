import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

const CURRICULUM_DIR = path.resolve(__dirname, '../../content/curriculum');

interface RawVocab { de: string; en: string; pos?: string; gender?: string }
interface RawExercise { type: string; [k: string]: unknown }
interface RawLesson { id: string; order: number; title: string; xp: number; exercises: RawExercise[] }
interface RawSkill { id: string; order: number; title: string; tip: string; vocab: RawVocab[]; lessons: RawLesson[] }
interface RawUnit {
  id: string; level: string; order: number; title: string; subtitle: string;
  description: string; color: string; icon: string; skills: RawSkill[];
}

const ACHIEVEMENTS = [
  { code: 'first_steps', title: 'First Steps', description: 'Complete your very first lesson.', icon: '🌱', color: '#3DD27E', metric: 'lessonsCompleted', threshold: 1 },
  { code: 'getting_started', title: 'Getting Started', description: 'Complete 10 lessons.', icon: '📘', color: '#3DA8FF', metric: 'lessonsCompleted', threshold: 10 },
  { code: 'dedicated', title: 'Dedicated', description: 'Complete 30 lessons.', icon: '📚', color: '#6157FF', metric: 'lessonsCompleted', threshold: 30 },
  { code: 'scholar', title: 'Scholar', description: 'Complete all 56 lessons.', icon: '🎓', color: '#A855F7', metric: 'lessonsCompleted', threshold: 56 },
  { code: 'unit_clear', title: 'Trailblazer', description: 'Finish a whole unit.', icon: '🏁', color: '#1ABC9C', metric: 'unitsCompleted', threshold: 1 },
  { code: 'a1_done', title: 'A1 Graduate', description: 'Finish the first 7 units (level A1).', icon: '⛰️', color: '#FF8A3D', metric: 'unitsCompleted', threshold: 7 },
  { code: 'course_clear', title: 'Sprachmeister', description: 'Finish all 14 units (A1 + A2).', icon: '👑', color: '#FFC83D', metric: 'unitsCompleted', threshold: 14 },
  { code: 'on_fire', title: 'On Fire', description: 'Reach a 3-day streak.', icon: '🔥', color: '#FF8A3D', metric: 'streak', threshold: 3 },
  { code: 'week_warrior', title: 'Week Warrior', description: 'Reach a 7-day streak.', icon: '🔥', color: '#FF4D6D', metric: 'streak', threshold: 7 },
  { code: 'unstoppable', title: 'Unstoppable', description: 'Reach a 30-day streak.', icon: '🚀', color: '#A855F7', metric: 'streak', threshold: 30 },
  { code: 'xp_100', title: 'Spark', description: 'Earn 100 total XP.', icon: '⚡', color: '#FFC83D', metric: 'totalXp', threshold: 100 },
  { code: 'xp_500', title: 'Charged Up', description: 'Earn 500 total XP.', icon: '⚡', color: '#FFB200', metric: 'totalXp', threshold: 500 },
  { code: 'xp_2000', title: 'XP Legend', description: 'Earn 2000 total XP.', icon: '🌟', color: '#FF9A3C', metric: 'totalXp', threshold: 2000 },
  { code: 'perfectionist', title: 'Perfectionist', description: 'Get a perfect score on 5 lessons.', icon: '💯', color: '#3DD27E', metric: 'perfectLessons', threshold: 5 },
  { code: 'wordsmith', title: 'Wordsmith', description: 'Learn 100 words.', icon: '🗣️', color: '#3DA8FF', metric: 'wordsLearned', threshold: 100 },
  { code: 'brainiac', title: 'Brainiac', description: 'Learn 250 words.', icon: '🧠', color: '#6157FF', metric: 'wordsLearned', threshold: 250 },
];

const BOT_NAMES = [
  'Lena', 'Max', 'Sofia', 'Jonas', 'Emma', 'Paul', 'Mia', 'Leon', 'Hannah', 'Felix',
  'Anna', 'Lukas', 'Marie', 'Finn', 'Laura', 'Noah', 'Lea', 'Elias', 'Clara', 'Ben',
  'Greta', 'Tom', 'Julia', 'Nico', 'Sarah', 'Jan', 'Nina', 'David', 'Frieda', 'Erik',
  'Katrin', 'Moritz', 'Pia', 'Tim', 'Vera', 'Ole', 'Ida', 'Hugo', 'Mara', 'Sven',
];
const AVATAR_SEEDS = ['fox', 'owl', 'bear', 'cat', 'panda', 'deer', 'rabbit', 'wolf', 'koala', 'tiger'];

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function mondayStr(): string {
  const d = new Date();
  const dow = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - dow);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

async function seedCurriculum() {
  const files = fs
    .readdirSync(CURRICULUM_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort();

  if (files.length === 0) throw new Error(`No curriculum files found in ${CURRICULUM_DIR}`);

  await prisma.course.upsert({
    where: { id: 'de' },
    create: { id: 'de', code: 'de', name: 'German', fromLang: 'en', toLang: 'de' },
    update: { name: 'German' },
  });

  let units = 0, skills = 0, lessons = 0, exercises = 0, words = 0;

  for (const file of files) {
    const unit: RawUnit = JSON.parse(fs.readFileSync(path.join(CURRICULUM_DIR, file), 'utf-8'));
    await prisma.unit.upsert({
      where: { id: unit.id },
      create: {
        id: unit.id, courseId: 'de', level: unit.level, order: unit.order,
        title: unit.title, subtitle: unit.subtitle, description: unit.description,
        color: unit.color, icon: unit.icon,
      },
      update: {
        order: unit.order, title: unit.title, subtitle: unit.subtitle,
        description: unit.description, color: unit.color, icon: unit.icon,
      },
    });
    units++;

    for (const skill of unit.skills) {
      await prisma.skill.upsert({
        where: { id: skill.id },
        create: { id: skill.id, unitId: unit.id, order: skill.order, title: skill.title, tip: skill.tip },
        update: { order: skill.order, title: skill.title, tip: skill.tip },
      });
      skills++;

      // Words (deterministic ids for idempotency)
      for (let wi = 0; wi < (skill.vocab || []).length; wi++) {
        const w = skill.vocab[wi];
        const id = `${skill.id}-w${wi}`;
        await prisma.word.upsert({
          where: { id },
          create: { id, skillId: skill.id, de: w.de, en: w.en, pos: w.pos ?? null, gender: w.gender ?? null },
          update: { de: w.de, en: w.en, pos: w.pos ?? null, gender: w.gender ?? null },
        });
        words++;
      }

      for (const lesson of skill.lessons) {
        await prisma.lesson.upsert({
          where: { id: lesson.id },
          create: { id: lesson.id, skillId: skill.id, order: lesson.order, title: lesson.title, xp: lesson.xp },
          update: { order: lesson.order, title: lesson.title, xp: lesson.xp },
        });
        lessons++;

        for (let ei = 0; ei < lesson.exercises.length; ei++) {
          const ex = lesson.exercises[ei];
          const id = `${lesson.id}-e${ei}`;
          await prisma.exercise.upsert({
            where: { id },
            create: { id, lessonId: lesson.id, order: ei, type: ex.type, data: JSON.stringify(ex) },
            update: { order: ei, type: ex.type, data: JSON.stringify(ex) },
          });
          exercises++;
        }
      }
    }
  }
  return { units, skills, lessons, exercises, words };
}

async function seedAchievements() {
  for (let i = 0; i < ACHIEVEMENTS.length; i++) {
    const a = ACHIEVEMENTS[i];
    await prisma.achievement.upsert({
      where: { id: a.code },
      create: { id: a.code, order: i, ...a },
      update: { order: i, ...a },
    });
  }
  return ACHIEVEMENTS.length;
}

async function seedBots() {
  const hash = bcrypt.hashSync('locked-bot-account', 8);
  const week = mondayStr();
  const TIERS = 10;
  const PER_TIER = 24;
  let count = 0;

  for (let tier = 0; tier < TIERS; tier++) {
    for (let i = 0; i < PER_TIER; i++) {
      const email = `bot-${tier}-${i}@fuchs.local`;
      const name = BOT_NAMES[(tier * PER_TIER + i) % BOT_NAMES.length];
      // Higher tiers grind more XP.
      const base = 40 + tier * 60;
      const weeklyXp = rand(base, base + 350 + tier * 40);
      await prisma.user.upsert({
        where: { email },
        create: {
          email, passwordHash: hash, displayName: name, isBot: true,
          leagueTier: tier, weeklyXp, weekStart: week,
          xp: weeklyXp * rand(2, 9), streak: rand(0, 60),
          avatarSeed: AVATAR_SEEDS[(tier + i) % AVATAR_SEEDS.length],
        },
        update: { leagueTier: tier, weeklyXp, weekStart: week },
      });
      count++;
    }
  }
  return count;
}

async function main() {
  console.log('🌱  Seeding Fuchs database...');
  const curr = await seedCurriculum();
  const ach = await seedAchievements();
  const bots = await seedBots();
  console.log(
    `✅  Curriculum: ${curr.units} units, ${curr.skills} skills, ${curr.lessons} lessons, ` +
      `${curr.exercises} exercises, ${curr.words} words.`
  );
  console.log(`✅  Achievements: ${ach}.  Leaderboard bots: ${bots}.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
