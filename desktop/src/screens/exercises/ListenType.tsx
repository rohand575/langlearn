import { useEffect } from 'react';
import type { ListenType as Data } from '../../lib/types';
import { ExerciseProps, Instruction } from './common';
import { SpeakButton } from '../../components/ui/SpeakButton';
import { speakGerman, ttsAvailable } from '../../lib/tts';
import { cn } from '../../lib/cn';

export function ListenType({ exercise, value, onChange, checked }: ExerciseProps) {
  const ex = exercise as Data & { id: string };

  useEffect(() => {
    const t = setTimeout(() => speakGerman(ex.audioText), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ex.id]);

  return (
    <div>
      <Instruction>Type what you hear</Instruction>
      {!ttsAvailable() && (
        <p className="mb-4 rounded-xl bg-gold/15 px-3 py-2 text-sm font-semibold text-ink">
          Audio isn't available here — the text is shown so you can still answer: <b>{ex.audioText}</b>
        </p>
      )}
      <div className="mb-6 flex items-center gap-3">
        <SpeakButton text={ex.audioText} size="lg" />
        <SpeakButton text={ex.audioText} size="lg" slow />
      </div>
      <input
        autoFocus
        disabled={checked}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Type in German…"
        lang="de"
        className={cn(
          'w-full rounded-2xl border-2 bg-surface2 px-4 py-4 text-xl font-semibold text-ink outline-none transition-colors placeholder:text-subtle',
          checked ? 'border-line' : 'border-line focus:border-brand'
        )}
      />
      {checked && <p className="mt-3 text-base text-muted">{ex.translation}</p>}
    </div>
  );
}
