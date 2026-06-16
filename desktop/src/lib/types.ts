// API response types mirroring the Fuchs backend.

export interface League {
  tier: number;
  name: string;
  color: string;
  icon: string;
}

export interface User {
  id: string;
  email: string;
  displayName: string;
  avatarSeed: string;
  createdAt: string;
  xp: number;
  weeklyXp: number;
  gems: number;
  hearts: number;
  maxHearts: number;
  minutesToNextHeart: number;
  streak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  freezeCount: number;
  dailyGoalXp: number;
  dailyXp: number;
  level: number;
  levelFloorXp: number;
  levelCeilXp: number;
  league: League;
  settings: { soundEnabled: boolean; theme: 'system' | 'light' | 'dark'; reducedMotion: boolean };
}

export interface LessonNode {
  id: string;
  order: number;
  title: string;
  xp: number;
  completed: boolean;
  bestScore: number;
  unlocked: boolean;
}

export interface SkillNode {
  id: string;
  order: number;
  title: string;
  unlocked: boolean;
  completed: boolean;
  lessonsTotal: number;
  lessonsCompleted: number;
  crown: number;
  lessons: LessonNode[];
}

export interface UnitNode {
  id: string;
  level: string;
  order: number;
  title: string;
  subtitle: string;
  description: string;
  color: string;
  icon: string;
  lessonsTotal: number;
  lessonsCompleted: number;
  completed: boolean;
  skills: SkillNode[];
}

export interface CourseTree {
  course: { id: string; name: string; fromLang: string; toLang: string } | null;
  units: UnitNode[];
}

export interface Vocab {
  id: string;
  de: string;
  en: string;
  pos: string | null;
  gender: string | null;
}

export interface SkillDetail {
  id: string;
  title: string;
  tip: string;
  words: Vocab[];
  lessons: { id: string; order: number; title: string; xp: number }[];
  unit: { id: string; title: string; color: string; icon: string; level: string };
}

// --- Exercises (discriminated union) ---
export type Lang = 'de' | 'en';

export interface SelectTranslation { type: 'select_translation'; prompt: string; promptLang: Lang; answerLang: Lang; correct: string; options: string[] }
export interface WordBank { type: 'word_bank'; prompt: string; promptLang: Lang; answerLang: Lang; answer: string; bank: string[] }
export interface TypeTranslation { type: 'type_translation'; prompt: string; promptLang: Lang; answerLang: Lang; accepted: string[] }
export interface MatchPairs { type: 'match_pairs'; pairs: { de: string; en: string }[] }
export interface ListenType { type: 'listen_type'; audioText: string; accepted: string[]; translation: string }
export interface FillBlank { type: 'fill_blank'; sentence: string; correct: string; options: string[]; translation: string }

export type ExerciseData = SelectTranslation | WordBank | TypeTranslation | MatchPairs | ListenType | FillBlank;
export type Exercise = ExerciseData & { id: string; order: number };

export interface LessonDetail {
  id: string;
  title: string;
  xp: number;
  skill: { id: string; title: string; tip: string; unit: { color: string; icon: string; title: string } };
  exercises: Exercise[];
}

export interface LessonRewards {
  xp: number;
  gems: number;
  score: number;
  accuracy: number;
  streakIncreased: boolean;
  goalMet: boolean;
  leveledUp: boolean;
  firstCompletion: boolean;
}

export interface ReviewItem {
  cardId: string;
  de: string;
  en: string;
  gender: string | null;
  pos: string | null;
  options: string[];
  repetitions: number;
}

export interface ReviewQueue {
  items: ReviewItem[];
  dueCount: number;
  totalCards: number;
  nextDue: string | null;
}

export interface LeaderboardEntry {
  id: string;
  displayName: string;
  weeklyXp: number;
  avatarSeed: string;
  isMe: boolean;
  rank: number;
}

export interface Leaderboard {
  league: League;
  nextLeague: League | null;
  prevLeague: League | null;
  promoteCount: number;
  demoteCount: number;
  entries: LeaderboardEntry[];
}

export interface Achievement {
  id: string;
  code: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  metric: string;
  threshold: number;
  progress: number;
  value: number;
  unlocked: boolean;
  percent: number;
}

export interface Stats {
  stats: {
    totalXp: number;
    streak: number;
    longestStreak: number;
    gems: number;
    lessonsCompleted: number;
    unitsCompleted: number;
    perfectLessons: number;
    wordsLearned: number;
  };
  totals: { unitsTotal: number; skillsTotal: number; lessonsTotal: number; wordsTotal: number };
  reviewDue: number;
}
