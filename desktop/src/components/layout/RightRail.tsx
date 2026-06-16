import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, Gem, Heart } from 'lucide-react';
import { useApp } from '../../store/app';
import { api } from '../../lib/api';
import { CircularProgress } from '../ui/CircularProgress';
import { Button } from '../ui/Button';
import { cn } from '../../lib/cn';

function Chip({ icon, value, color }: { icon: React.ReactNode; value: number | string; color: string }) {
  return (
    <div className="flex items-center gap-1.5 rounded-2xl bg-surface2 px-3 py-2">
      <span style={{ color }}>{icon}</span>
      <span className="font-display text-lg font-extrabold text-ink">{value}</span>
    </div>
  );
}

export function RightRail() {
  const user = useApp((s) => s.user)!;
  const setUser = useApp((s) => s.setUser);
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const goalPct = user.dailyGoalXp ? user.dailyXp / user.dailyGoalXp : 0;

  async function refill() {
    setBusy(true);
    try {
      const { user: u } = await api.refillHearts();
      setUser(u);
    } catch {
      navigate('/shop');
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside className="hidden w-[320px] shrink-0 flex-col gap-4 overflow-y-auto border-l border-line bg-bg p-5 scroll-area xl:flex">
      <div className="flex items-center justify-between gap-2">
        <Chip icon={<Flame size={20} fill="currentColor" />} value={user.streak} color="#FF8A3D" />
        <Chip icon={<Gem size={20} fill="currentColor" />} value={user.gems} color="#3DA8FF" />
        <Chip icon={<Heart size={20} fill="currentColor" />} value={user.hearts} color="#FF4D6D" />
      </div>

      {/* Daily goal */}
      <div className="card p-5">
        <h3 className="mb-3 font-display text-base font-extrabold text-ink">Daily goal</h3>
        <div className="flex items-center gap-4">
          <CircularProgress value={goalPct} size={88} stroke={11} color="#6157FF">
            <div className="text-center">
              <div className="font-display text-xl font-extrabold text-ink">{user.dailyXp}</div>
              <div className="text-[10px] font-bold uppercase text-subtle">/ {user.dailyGoalXp}</div>
            </div>
          </CircularProgress>
          <div className="flex-1 text-sm">
            {goalPct >= 1 ? (
              <p className="font-bold text-success">Goal complete! 🎉 Come back tomorrow to keep your streak.</p>
            ) : (
              <p className="text-muted">
                Earn <span className="font-extrabold text-ink">{Math.max(0, user.dailyGoalXp - user.dailyXp)} XP</span> more
                today to hit your goal and grow your streak.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Hearts */}
      <div className="card p-5">
        <h3 className="mb-3 font-display text-base font-extrabold text-ink">Hearts</h3>
        <div className="mb-3 flex gap-1.5">
          {Array.from({ length: user.maxHearts }).map((_, i) => (
            <Heart
              key={i}
              size={28}
              className={cn(i < user.hearts ? 'text-danger' : 'text-line')}
              fill={i < user.hearts ? '#FF4D6D' : 'transparent'}
            />
          ))}
        </div>
        {user.hearts >= user.maxHearts ? (
          <p className="text-sm text-muted">Hearts are full — you're ready to learn!</p>
        ) : (
          <>
            <p className="mb-3 text-sm text-muted">
              Next heart in <span className="font-bold text-ink">{user.minutesToNextHeart} min</span>. Run out and you can
              refill with gems.
            </p>
            <Button size="sm" variant="primary" fullWidth loading={busy} onClick={refill}>
              <Gem size={16} fill="currentColor" /> Refill · 350
            </Button>
          </>
        )}
      </div>

      {/* League */}
      <button
        onClick={() => navigate('/leaderboard')}
        className="card flex items-center gap-3 p-5 text-left transition-shadow hover:shadow-cardhover"
      >
        <span className="text-3xl">{user.league.icon}</span>
        <div>
          <div className="font-display text-base font-extrabold text-ink">{user.league.name} League</div>
          <div className="text-sm text-muted">{user.weeklyXp} XP this week · view standings</div>
        </div>
      </button>
    </aside>
  );
}
