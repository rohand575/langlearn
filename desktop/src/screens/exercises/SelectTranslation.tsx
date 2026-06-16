import type { SelectTranslation as Data } from '../../lib/types';
import { ExerciseProps, Instruction, PromptBubble, optionClass } from './common';
import { sfx } from '../../lib/sound';
import { cn } from '../../lib/cn';

export function SelectTranslation({ exercise, value, onChange, checked }: ExerciseProps) {
  const ex = exercise as Data & { id: string };
  return (
    <div>
      <Instruction>Select the correct translation</Instruction>
      <PromptBubble text={ex.prompt} lang={ex.promptLang} />
      <div className="grid gap-3 sm:grid-cols-2">
        {ex.options.map((opt, i) => (
          <button
            key={opt}
            disabled={checked}
            onClick={() => {
              sfx.select();
              onChange(opt);
            }}
            className={cn(
              'flex items-center gap-3 rounded-2xl border-2 px-4 py-4 text-left text-lg font-bold transition-colors',
              optionClass(checked, value === opt, opt === ex.correct)
            )}
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-current text-sm opacity-60">
              {i + 1}
            </span>
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}
