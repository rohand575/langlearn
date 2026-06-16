import type { ReviewCard } from '@prisma/client';
import { addDays, dayStr } from '../lib/time';

// SM-2 spaced repetition. `quality` is 0..5 (Anki/SuperMemo convention):
//   5 = perfect recall, 3 = correct but hard, <3 = forgotten.
export interface Sm2Update {
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  dueDate: Date;
  lastReviewed: Date;
}

export function sm2(card: Pick<ReviewCard, 'easeFactor' | 'intervalDays' | 'repetitions'>, quality: number): Sm2Update {
  const q = Math.max(0, Math.min(5, quality));
  let { easeFactor, intervalDays, repetitions } = card;

  if (q < 3) {
    // Lapse: relearn from the start, keep ease but nudge it down a touch.
    repetitions = 0;
    intervalDays = 1;
  } else {
    if (repetitions === 0) intervalDays = 1;
    else if (repetitions === 1) intervalDays = 6;
    else intervalDays = Math.round(intervalDays * easeFactor);
    repetitions += 1;
  }

  easeFactor = easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  if (easeFactor < 1.3) easeFactor = 1.3;

  const due = addDays(dayStr(), intervalDays);
  return {
    easeFactor: Number(easeFactor.toFixed(2)),
    intervalDays,
    repetitions,
    dueDate: new Date(due + 'T00:00:00'),
    lastReviewed: new Date(),
  };
}

// Map a simple correct/hard signal to an SM-2 quality score.
export function qualityFrom(correct: boolean, hard: boolean): number {
  if (!correct) return 1;
  return hard ? 3 : 5;
}
