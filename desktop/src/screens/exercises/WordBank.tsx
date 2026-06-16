import type { WordBank as Data } from '../../lib/types';
import { ExerciseProps, Instruction, PromptBubble } from './common';
import { sfx } from '../../lib/sound';
import { cn } from '../../lib/cn';

export function WordBank({ exercise, value, onChange, checked }: ExerciseProps) {
  const ex = exercise as Data & { id: string };
  const chosen: number[] = Array.isArray(value) ? value : [];
  const used = new Set(chosen);
  const dir = ex.answerLang === 'de' ? 'Write this in German' : 'Write this in English';

  const add = (i: number) => {
    if (checked) return;
    sfx.select();
    onChange([...chosen, i]);
  };
  const removeAt = (pos: number) => {
    if (checked) return;
    sfx.tap();
    onChange(chosen.filter((_, idx) => idx !== pos));
  };

  return (
    <div>
      <Instruction>{dir}</Instruction>
      <PromptBubble text={ex.prompt} lang={ex.promptLang} />

      {/* Build area */}
      <div className="mb-6 flex min-h-[64px] flex-wrap content-start gap-2 border-b-2 border-line pb-3">
        {chosen.map((i, pos) => (
          <button
            key={`${i}-${pos}`}
            onClick={() => removeAt(pos)}
            className="rounded-xl border-2 border-line bg-surface px-4 py-2 text-lg font-bold text-ink shadow-card"
          >
            {ex.bank[i]}
          </button>
        ))}
      </div>

      {/* Bank */}
      <div className="flex flex-wrap gap-2">
        {ex.bank.map((tok, i) =>
          used.has(i) ? (
            <span key={i} className="rounded-xl border-2 border-dashed border-line bg-surface2 px-4 py-2 text-lg font-bold text-transparent">
              {tok}
            </span>
          ) : (
            <button
              key={i}
              disabled={checked}
              onClick={() => add(i)}
              className={cn(
                'rounded-xl border-2 border-line bg-surface px-4 py-2 text-lg font-bold text-ink shadow-card transition-transform active:scale-95',
                !checked && 'hover:border-brand/50'
              )}
            >
              {tok}
            </button>
          )
        )}
      </div>
    </div>
  );
}
