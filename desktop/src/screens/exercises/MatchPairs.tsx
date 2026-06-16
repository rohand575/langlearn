import { useEffect, useMemo, useState } from 'react';
import type { MatchPairs as Data } from '../../lib/types';
import { ExerciseProps, Instruction } from './common';
import { speakGerman } from '../../lib/tts';
import { sfx } from '../../lib/sound';
import { cn } from '../../lib/cn';

interface Tile { pid: number; text: string; side: 'de' | 'en' }

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

export function MatchPairs({ exercise, onChange, checked }: ExerciseProps) {
  const ex = exercise as Data & { id: string };
  const left = useMemo(() => shuffle(ex.pairs.map((p, pid) => ({ pid, text: p.de, side: 'de' as const }))), [ex.id]);
  const right = useMemo(() => shuffle(ex.pairs.map((p, pid) => ({ pid, text: p.en, side: 'en' as const }))), [ex.id]);

  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [sel, setSel] = useState<Tile | null>(null);
  const [wrong, setWrong] = useState(0);
  const [flash, setFlash] = useState<string | null>(null);

  const total = ex.pairs.length;
  useEffect(() => {
    onChange({ matched: matched.size, total, wrong, allMatched: matched.size === total });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matched, wrong]);

  function key(t: Tile) {
    return `${t.side}-${t.pid}`;
  }

  function tap(t: Tile) {
    if (checked || matched.has(t.pid)) return;
    if (t.side === 'de') speakGerman(t.text);
    if (!sel) {
      sfx.select();
      setSel(t);
      return;
    }
    if (sel.side === t.side) {
      setSel(t);
      return;
    }
    // opposite side -> evaluate
    if (sel.pid === t.pid) {
      sfx.correct();
      setMatched((m) => new Set(m).add(t.pid));
      setSel(null);
    } else {
      sfx.wrong();
      setWrong((w) => w + 1);
      const k = key(t);
      setFlash(k);
      setTimeout(() => setFlash(null), 450);
      setSel(null);
    }
  }

  function tileCls(t: Tile) {
    const k = key(t);
    if (matched.has(t.pid)) return 'border-success bg-success/12 text-success opacity-60';
    if (sel && key(sel) === k) return 'border-brand bg-brand/10 text-ink';
    if (flash === k) return 'border-danger bg-danger/12 text-ink animate-shake';
    return 'border-line bg-surface text-ink hover:border-brand/50';
  }

  return (
    <div>
      <Instruction>Tap the matching pairs</Instruction>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-3">
          {left.map((t) => (
            <button
              key={key(t)}
              disabled={checked || matched.has(t.pid)}
              onClick={() => tap(t)}
              className={cn('rounded-2xl border-2 px-4 py-4 text-lg font-bold transition-colors', tileCls(t))}
            >
              {t.text}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-3">
          {right.map((t) => (
            <button
              key={key(t)}
              disabled={checked || matched.has(t.pid)}
              onClick={() => tap(t)}
              className={cn('rounded-2xl border-2 px-4 py-4 text-lg font-bold transition-colors', tileCls(t))}
            >
              {t.text}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
