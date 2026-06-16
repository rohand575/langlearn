import type { ReactNode } from 'react';
import type { Exercise, Lang } from '../../lib/types';
import { Mascot, type Mood } from '../../components/Mascot';
import { SpeakButton } from '../../components/ui/SpeakButton';
import { cn } from '../../lib/cn';

export interface ExerciseProps {
  exercise: Exercise;
  value: any;
  onChange: (v: any) => void;
  checked: boolean;
}

export function Instruction({ children }: { children: ReactNode }) {
  return <h2 className="mb-6 font-display text-2xl font-extrabold text-ink">{children}</h2>;
}

/** Mascot + speech bubble holding the prompt; German prompts get an audio button. */
export function PromptBubble({ text, lang, mood = 'happy' }: { text: string; lang: Lang; mood?: Mood }) {
  return (
    <div className="mb-8 flex items-end gap-3">
      <Mascot mood={mood} size={92} />
      <div className="relative mb-3 flex items-center gap-3 rounded-2xl rounded-bl-none border-2 border-line bg-surface px-4 py-3">
        <span className="absolute -left-2 bottom-3 h-4 w-4 rotate-45 border-b-2 border-l-2 border-line bg-surface" />
        {lang === 'de' && <SpeakButton text={text} size="sm" />}
        <span className="text-xl font-bold text-ink">{text}</span>
      </div>
    </div>
  );
}

export function optionClass(checked: boolean, selected: boolean, isCorrect: boolean): string {
  if (!checked)
    return selected
      ? 'border-brand bg-brand/8 text-ink'
      : 'border-line bg-surface text-ink hover:border-brand/50 hover:bg-surface2';
  if (isCorrect) return 'border-success bg-success/12 text-ink';
  if (selected) return 'border-danger bg-danger/12 text-ink';
  return 'border-line bg-surface text-subtle opacity-60';
}

export function tileText(ex: Exercise): string {
  return 'prompt' in ex ? (ex as any).prompt : '';
}
