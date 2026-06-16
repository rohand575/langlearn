import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { X, Check, Dumbbell } from 'lucide-react';
import { api } from '../lib/api';
import { useApp } from '../store/app';
import type { ReviewItem } from '../lib/types';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import { SpeakButton } from '../components/ui/SpeakButton';
import { FullScreenLoader } from '../components/ui/Spinner';
import { Mascot } from '../components/Mascot';
import { optionClass } from './exercises/common';
import { speakGerman, stopSpeaking } from '../lib/tts';
import { sfx } from '../lib/sound';
import { cn } from '../lib/cn';

export function Review() {
  const navigate = useNavigate();
  const setUser = useApp((s) => s.setUser);

  const [items, setItems] = useState<ReviewItem[] | null>(null);
  const [meta, setMeta] = useState<{ total: number; nextDue: string | null }>({ total: 0, nextDue: null });
  const [pos, setPos] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [results, setResults] = useState<{ cardId: string; correct: boolean }[]>([]);
  const [summary, setSummary] = useState<{ xp: number; correct: number; total: number } | null>(null);

  useEffect(() => {
    api.review().then((r) => {
      setItems(r.items);
      setMeta({ total: r.totalCards, nextDue: r.nextDue });
    });
    return () => stopSpeaking();
  }, []);

  useEffect(() => {
    if (items && items[pos]) speakGerman(items[pos].de);
  }, [items, pos]);

  if (!items) return <FullScreenLoader label="Gathering your review…" />;

  if (items.length === 0)
    return (
      <EmptyState total={meta.total} nextDue={meta.nextDue} onHome={() => navigate('/')} />
    );

  if (summary) return <ReviewSummary {...summary} onDone={() => navigate('/')} />;

  const item = items[pos];

  function pick(opt: string) {
    if (picked) return;
    setPicked(opt);
    const correct = opt === item.en;
    if (correct) sfx.correct();
    else sfx.wrong();
    setResults((r) => [...r, { cardId: item.cardId, correct }]);
  }

  async function next() {
    const np = pos + 1;
    if (np >= items!.length) {
      const res = await api.submitReview(results);
      setUser(res.user);
      setSummary({ xp: res.rewards.xp, correct: res.rewards.correct, total: res.rewards.total });
    } else {
      setPicked(null);
      setPos(np);
    }
  }

  return (
    <div className="flex h-full flex-col bg-bg">
      <div className="flex items-center gap-4 px-6 py-5">
        <button onClick={() => navigate('/')} className="text-subtle hover:text-ink">
          <X size={28} />
        </button>
        <ProgressBar value={pos / items.length} color="#3DD27E" height={18} />
        <span className="font-display text-sm font-extrabold text-muted">
          {pos + 1}/{items.length}
        </span>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-6">
        <motion.div key={item.cardId} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-xl">
          <p className="mb-6 text-center text-sm font-extrabold uppercase tracking-widest text-subtle">
            What does this mean?
          </p>
          <div className="mb-8 flex items-center justify-center gap-3">
            <SpeakButton text={item.de} size="lg" />
            <span className="font-display text-4xl font-extrabold text-ink">
              {item.gender && <span className="text-subtle">{item.gender} </span>}
              {item.de}
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {item.options.map((opt) => (
              <button
                key={opt}
                disabled={!!picked}
                onClick={() => pick(opt)}
                className={cn(
                  'rounded-2xl border-2 px-4 py-4 text-lg font-bold transition-colors',
                  optionClass(!!picked, picked === opt, opt === item.en)
                )}
              >
                {opt}
              </button>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="border-t border-line bg-surface">
        <div className="mx-auto flex w-full max-w-xl justify-end px-6 py-5">
          <Button size="lg" disabled={!picked} onClick={next} className="min-w-[160px]">
            {pos + 1 >= items.length ? 'Finish' : 'Continue'}
          </Button>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ total, nextDue, onHome }: { total: number; nextDue: string | null; onHome: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 bg-bg px-6 text-center">
      <Mascot mood="sleep" size={130} />
      <div>
        <h1 className="font-display text-3xl font-extrabold text-ink">Nothing to review yet</h1>
        <p className="mt-2 max-w-md text-muted">
          {total === 0
            ? 'Complete a few lessons first — the words you learn will show up here for spaced-repetition practice.'
            : nextDue
            ? `You're all caught up! Your next words are scheduled for ${new Date(nextDue).toLocaleDateString()}.`
            : "You're all caught up!"}
        </p>
      </div>
      <Button size="lg" onClick={onHome}>
        Back to learning
      </Button>
    </div>
  );
}

function ReviewSummary({ xp, correct, total, onDone }: { xp: number; correct: number; total: number; onDone: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 bg-bg px-6 text-center">
      <span className="flex h-24 w-24 items-center justify-center rounded-3xl bg-success/15 text-success">
        <Dumbbell size={52} />
      </span>
      <h1 className="font-display text-3xl font-extrabold text-ink">Practice complete!</h1>
      <div className="flex gap-4">
        <div className="w-32 rounded-2xl border-2 border-gold p-0.5">
          <div className="rounded-[14px] bg-gold py-1 text-xs font-extrabold uppercase text-white">XP</div>
          <div className="py-3 font-display text-3xl font-extrabold text-gold">+{xp}</div>
        </div>
        <div className="w-32 rounded-2xl border-2 border-success p-0.5">
          <div className="rounded-[14px] bg-success py-1 text-xs font-extrabold uppercase text-white">Correct</div>
          <div className="py-3 font-display text-3xl font-extrabold text-success">
            {correct}/{total}
          </div>
        </div>
      </div>
      <Button size="lg" className="min-w-[240px]" onClick={onDone}>
        Continue
      </Button>
    </div>
  );
}
