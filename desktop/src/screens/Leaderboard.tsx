import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUp, ArrowDown } from 'lucide-react';
import { api } from '../lib/api';
import type { Leaderboard as LeaderboardData, LeaderboardEntry } from '../lib/types';
import { Card } from '../components/ui/Card';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { FullScreenLoader } from '../components/ui/Spinner';
import { cn } from '../lib/cn';

export function Leaderboard() {
  const [data, setData] = useState<LeaderboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.leaderboard().then(setData).catch((e) => setError(e.message));
  }, []);

  if (error)
    return (
      <div>
        <h1 className="mb-6 font-display text-3xl font-extrabold text-ink">Leaderboard</h1>
        <Card className="flex flex-col items-center gap-3 py-10 text-center text-muted">
          <p className="font-bold text-danger">Couldn't load the leaderboard.</p>
          <p className="text-sm">{error}</p>
          <Button variant="outline" onClick={() => location.reload()}>
            Retry
          </Button>
        </Card>
      </div>
    );

  if (!data) return <FullScreenLoader label="Loading the leaderboard…" />;

  const { league, nextLeague, prevLeague, promoteCount, demoteCount, entries } = data;
  const total = entries.length;

  return (
    <div>
      <h1 className="mb-6 font-display text-3xl font-extrabold text-ink">Leaderboard</h1>

      <Card className="mb-6 flex flex-col items-center gap-2 py-7 text-center">
        <div
          className="flex h-20 w-20 items-center justify-center rounded-3xl text-5xl shadow-card"
          style={{ background: `${league.color}22` }}
        >
          {league.icon}
        </div>
        <h2 className="font-display text-2xl font-extrabold text-ink">{league.name} League</h2>
        <p className="text-sm text-muted">This week's competition — keep earning XP to climb.</p>
        <div className="mt-1 flex items-center gap-4 text-xs font-bold">
          {prevLeague && (
            <span className="flex items-center gap-1 text-muted">
              <ArrowDown size={14} className="text-danger" /> {prevLeague.name}
            </span>
          )}
          {nextLeague && (
            <span className="flex items-center gap-1 text-muted">
              <ArrowUp size={14} className="text-success" /> {nextLeague.name}
            </span>
          )}
        </div>
      </Card>

      <div className="card overflow-hidden p-2">
        {entries.map((entry, i) => {
          const showPromote = promoteCount > 0 && i === promoteCount;
          const showDemote = demoteCount > 0 && i === total - demoteCount;
          return (
            <div key={entry.id}>
              {showPromote && <ZoneDivider kind="promote" />}
              {showDemote && <ZoneDivider kind="demote" />}
              <Row entry={entry} index={i} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ZoneDivider({ kind }: { kind: 'promote' | 'demote' }) {
  const promote = kind === 'promote';
  return (
    <div className="my-1 flex items-center gap-3 px-3">
      <span className={cn('h-px flex-1', promote ? 'bg-success/40' : 'bg-danger/40')} />
      <span
        className={cn(
          'flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wide',
          promote ? 'text-success' : 'text-danger'
        )}
      >
        {promote ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
        {promote ? 'Promotion zone' : 'Demotion zone'}
      </span>
      <span className={cn('h-px flex-1', promote ? 'bg-success/40' : 'bg-danger/40')} />
    </div>
  );
}

const RANK_BADGE: Record<number, string> = {
  1: 'bg-gold/20 text-gold',
  2: 'bg-subtle/20 text-subtle',
  3: 'bg-streak/20 text-streak',
};

function Row({ entry, index }: { entry: LeaderboardEntry; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.025, 0.4) }}
      className={cn(
        'flex items-center gap-3 rounded-2xl px-3 py-2.5',
        entry.isMe && 'bg-brand/10'
      )}
    >
      <span
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold',
          RANK_BADGE[entry.rank] ?? 'text-subtle'
        )}
      >
        {entry.rank}
      </span>
      <Avatar name={entry.displayName} seed={entry.avatarSeed} size={40} />
      <span className={cn('flex-1 truncate font-bold text-ink', entry.isMe && 'font-extrabold')}>
        {entry.displayName}
        {entry.isMe && <span className="ml-2 text-xs font-extrabold uppercase text-brand">You</span>}
      </span>
      <span className={cn('shrink-0 font-display text-sm font-extrabold tabular-nums', entry.isMe ? 'text-brand' : 'text-muted')}>
        {entry.weeklyXp} XP
      </span>
    </motion.div>
  );
}
