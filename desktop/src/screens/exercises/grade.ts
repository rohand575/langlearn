import type { Exercise } from '../../lib/types';
import { matchesAny, normalize } from '../../lib/text';

// Whether the current answer value is "complete enough" to allow checking.
export function isComplete(ex: Exercise, value: any): boolean {
  switch (ex.type) {
    case 'select_translation':
    case 'fill_blank':
      return typeof value === 'string' && value.length > 0;
    case 'type_translation':
    case 'listen_type':
      return typeof value === 'string' && value.trim().length > 0;
    case 'word_bank':
      return Array.isArray(value) && value.length > 0;
    case 'match_pairs':
      return !!value && value.allMatched === true;
    default:
      return false;
  }
}

// Grade the answer. Returns true if correct.
export function grade(ex: Exercise, value: any): boolean {
  switch (ex.type) {
    case 'select_translation':
    case 'fill_blank':
      return value === ex.correct;
    case 'type_translation':
    case 'listen_type':
      return matchesAny(String(value ?? ''), ex.accepted);
    case 'word_bank': {
      const tokens = (value as number[]).map((i) => ex.bank[i]);
      return normalize(tokens.join(' ')) === normalize(ex.answer);
    }
    case 'match_pairs':
      return !!value && value.wrong === 0;
    default:
      return false;
  }
}

// A short, human-readable "correct answer" for the feedback banner.
export function correctAnswerText(ex: Exercise): string {
  switch (ex.type) {
    case 'select_translation':
    case 'fill_blank':
      return ex.correct;
    case 'type_translation':
    case 'listen_type':
      return ex.accepted[0];
    case 'word_bank':
      return ex.answer;
    default:
      return '';
  }
}
