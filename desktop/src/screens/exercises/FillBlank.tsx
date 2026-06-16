import type { FillBlank as Data } from '../../lib/types';
import { ExerciseProps, Instruction, optionClass } from './common';
import { SpeakButton } from '../../components/ui/SpeakButton';
import { sfx } from '../../lib/sound';
import { cn } from '../../lib/cn';

export function FillBlank({ exercise, value, onChange, checked }: ExerciseProps) {
  const ex = exercise as Data & { id: string };
  const [before, after] = ex.sentence.split('___');
  const full = ex.sentence.replace('___', value || '____');

  return (
    <div>
      <Instruction>Fill in the blank</Instruction>
      <div className="mb-2 flex items-center gap-3">
        <SpeakButton text={full} size="sm" />
        <p className="text-2xl font-bold leading-relaxed text-ink">
          {before}
          <span
            className={cn(
              'mx-1 inline-flex min-w-[80px] justify-center rounded-lg border-b-4 px-3 pb-1 font-extrabold',
              value ? 'border-brand text-brand' : 'border-line text-subtle'
            )}
          >
            {value || '   '}
          </span>
          {after}
        </p>
      </div>
      <p className="mb-7 text-base text-muted">{ex.translation}</p>

      <div className="grid gap-3 sm:grid-cols-3">
        {ex.options.map((opt) => (
          <button
            key={opt}
            disabled={checked}
            onClick={() => {
              sfx.select();
              onChange(opt);
            }}
            className={cn(
              'rounded-2xl border-2 px-4 py-4 text-center text-lg font-bold transition-colors',
              optionClass(checked, value === opt, opt === ex.correct)
            )}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}
