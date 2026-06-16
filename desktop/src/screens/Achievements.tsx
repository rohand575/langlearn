import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { api } from '../lib/api';
import type { Achievement } from '../lib/types';
import { Button } from '../components/ui/Button';
import { FullScreenLoader } from '../components/ui/Spinner';
import { cn } from '../lib/cn';

export function Achievements() {
  const [items, setItems] = useState<Achievement[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .achievements()
      .then((r) => setItems(r.achievements))
      .catch((e) => setError(e.message));
  }, []);

  if (error)
    return (
      <div>
        <h1 className="mb-6 font-display text-3xl font-extrabold text-ink">Achievements</h1>
        <div className="card flex flex-col items-center gap-3 py-10 text-center text-muted">
          <p className="font-bold text-danger">Couldn't load achievements.</p>
          <p className="text-sm">{error}</p>
          <Button variant="outline" onClick={() => location.reload()}>
            Retry
          </Button>
        </div>
      </div>
    );

  if (!items) return <FullScreenLoader label="Loading achievements…" />;

  const unlocked = items.filter((a) => a.unlocked).length;

  return (
    <div>
      <h1 className="mb-1 font-display text-3xl font-extrabold text-ink">Achievements</h1>
      <p className="mb-6 text-sm font-bold text-muted">
        {unlocked} of {items.length} unlocked
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {items.map((a, i) => (
          <AchievementCard key={a.id} achievement={a} index={i} />
        ))}
      </div>
    </div>
  );
}

function AchievementCard({ achievement: a, index }: { achievement: Achievement; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.03, 0.4) }}
      className={cn(
        'card flex gap-4 p-4 transition-opacity',
        a.unlocked ? 'border-2' : 'opacity-70'
      )}
      style={a.unlocked ? { borderColor: a.color } : undefined}
    >
      <div className="relative shrink-0">
        <div
          className={cn(
            'flex h-14 w-14 items-center justify-center rounded-2xl text-3xl',
            !a.unlocked && 'grayscale'
          )}
          style={{
            background: a.unlocked ? a.color : 'rgb(var(--surface-2))',
          }}
        >
          {a.icon}
        </div>
        {a.unlocked && (
          <span
            className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-surface text-white"
            style={{ background: a.color }}
          >
            <Check size={13} strokeWidth={3.5} />
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h3 className={cn('font-display font-extrabold', a.unlocked ? 'text-ink' : 'text-muted')}>
          {a.title}
        </h3>
        <p className="mb-2 text-sm leading-snug text-muted">{a.description}</p>
        <div className="flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface2">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${Math.min(100, a.percent)}%`, background: a.color }}
            />
          </div>
          <span className="shrink-0 text-xs font-bold tabular-nums text-subtle">
            {a.progress}/{a.threshold}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
