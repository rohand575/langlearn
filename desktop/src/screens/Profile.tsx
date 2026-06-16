import { useEffect, useState, type ReactNode } from 'react';
import { Flame, Trophy, Zap, BookOpen, Sparkles, Layers, Star, Shield, LogOut } from 'lucide-react';
import { api } from '../lib/api';
import { useApp } from '../store/app';
import type { Stats } from '../lib/types';
import { Card } from '../components/ui/Card';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { CircularProgress } from '../components/ui/CircularProgress';

export function Profile() {
  const user = useApp((s) => s.user)!;
  const logout = useApp((s) => s.logout);

  const [data, setData] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.stats().then(setData).catch((e) => setError(e.message));
  }, []);

  const span = Math.max(1, user.levelCeilXp - user.levelFloorXp);
  const levelProgress = (user.xp - user.levelFloorXp) / span;
  const joined = new Date(user.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div>
      <h1 className="mb-6 font-display text-3xl font-extrabold text-ink">Profile</h1>

      <Card className="mb-6 flex flex-col items-center gap-4 py-7 text-center sm:flex-row sm:text-left">
        <Avatar name={user.displayName} seed={user.avatarSeed} size={88} />
        <div className="flex-1">
          <h2 className="font-display text-2xl font-extrabold text-ink">{user.displayName}</h2>
          <p className="text-sm text-muted">{user.email}</p>
          <p className="mt-1 text-xs font-bold text-subtle">Joined {joined}</p>
        </div>
        <CircularProgress value={levelProgress} size={96} stroke={10} color="#6157FF">
          <div className="text-center">
            <div className="text-[10px] font-extrabold uppercase tracking-wide text-subtle">Lv</div>
            <div className="font-display text-2xl font-extrabold text-ink">{user.level}</div>
          </div>
        </CircularProgress>
      </Card>

      {error ? (
        <Card className="text-center text-sm text-muted">
          <p className="font-bold text-danger">Couldn't load your stats.</p>
          <p>{error}</p>
        </Card>
      ) : !data ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="card h-[104px] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Tile icon={<Flame size={22} />} color="#FF8A3D" value={user.streak} label="Day streak" />
          <Tile icon={<Trophy size={22} />} color="#FFC83D" value={user.longestStreak} label="Longest streak" />
          <Tile icon={<Zap size={22} />} color="#6157FF" value={data.stats.totalXp.toLocaleString()} label="Total XP" />
          <Tile
            icon={<BookOpen size={22} />}
            color="#3DD27E"
            value={`${data.stats.lessonsCompleted}/${data.totals.lessonsTotal}`}
            label="Lessons completed"
          />
          <Tile icon={<Sparkles size={22} />} color="#A855F7" value={data.stats.wordsLearned} label="Words learned" />
          <Tile
            icon={<Layers size={22} />}
            color="#3DA8FF"
            value={`${data.stats.unitsCompleted}/${data.totals.unitsTotal}`}
            label="Units completed"
          />
          <Tile icon={<Star size={22} />} color="#FFC83D" value={data.stats.perfectLessons} label="Perfect lessons" />
          <Tile
            icon={<span className="text-xl leading-none">{user.league.icon}</span>}
            color={user.league.color}
            value={user.league.name}
            label="Current league"
          />
        </div>
      )}

      <div className="mt-8 flex justify-center">
        <Button variant="outline" onClick={logout}>
          <LogOut size={16} /> Log out
        </Button>
      </div>
    </div>
  );
}

function Tile({
  icon,
  color,
  value,
  label,
}: {
  icon: ReactNode;
  color: string;
  value: ReactNode;
  label: string;
}) {
  return (
    <div className="card flex flex-col items-center gap-1.5 p-4 text-center">
      <span
        className="flex h-11 w-11 items-center justify-center rounded-2xl"
        style={{ background: `${color}1f`, color }}
      >
        {icon}
      </span>
      <div className="font-display text-xl font-extrabold leading-tight text-ink">{value}</div>
      <div className="text-xs font-bold text-muted">{label}</div>
    </div>
  );
}
