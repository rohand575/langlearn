import type { TypeTranslation as Data } from '../../lib/types';
import { ExerciseProps, Instruction, PromptBubble } from './common';
import { cn } from '../../lib/cn';

export function TypeTranslation({ exercise, value, onChange, checked }: ExerciseProps) {
  const ex = exercise as Data & { id: string };
  const dirLabel = ex.answerLang === 'de' ? 'Write this in German' : 'Write this in English';
  return (
    <div>
      <Instruction>{dirLabel}</Instruction>
      <PromptBubble text={ex.prompt} lang={ex.promptLang} />
      <textarea
        autoFocus
        rows={3}
        disabled={checked}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Type your answer…"
        lang={ex.answerLang}
        className={cn(
          'w-full resize-none rounded-2xl border-2 bg-surface2 px-4 py-3 text-xl font-semibold text-ink outline-none transition-colors placeholder:text-subtle',
          checked ? 'border-line' : 'border-line focus:border-brand'
        )}
      />
    </div>
  );
}
