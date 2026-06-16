import { NavLink } from 'react-router-dom';
import { Home, Dumbbell, Trophy, Award, Gem, User as UserIcon, Settings as SettingsIcon } from 'lucide-react';
import { Mascot } from '../Mascot';
import { cn } from '../../lib/cn';
import { sfx } from '../../lib/sound';

const NAV = [
  { to: '/', label: 'Learn', icon: Home, end: true },
  { to: '/review', label: 'Practice', icon: Dumbbell, end: false },
  { to: '/leaderboard', label: 'Leagues', icon: Trophy, end: false },
  { to: '/achievements', label: 'Achievements', icon: Award, end: false },
  { to: '/shop', label: 'Shop', icon: Gem, end: false },
  { to: '/profile', label: 'Profile', icon: UserIcon, end: false },
];

export function Sidebar() {
  return (
    <aside className="flex w-[240px] shrink-0 flex-col border-r border-line bg-surface px-3 py-5">
      <div className="mb-7 flex items-center gap-2 px-3">
        <Mascot mood="happy" size={40} />
        <span className="font-display text-2xl font-extrabold tracking-tight text-brand">Fuchs</span>
      </div>

      <nav className="flex flex-1 flex-col gap-1.5">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => sfx.tap()}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[15px] font-bold uppercase tracking-wide transition-colors',
                isActive ? 'bg-brand/12 text-brand' : 'text-muted hover:bg-surface2 hover:text-ink'
              )
            }
          >
            <Icon size={22} strokeWidth={2.4} />
            {label}
          </NavLink>
        ))}
      </nav>

      <NavLink
        to="/settings"
        onClick={() => sfx.tap()}
        className={({ isActive }) =>
          cn(
            'flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[15px] font-bold uppercase tracking-wide transition-colors',
            isActive ? 'bg-brand/12 text-brand' : 'text-muted hover:bg-surface2 hover:text-ink'
          )
        }
      >
        <SettingsIcon size={22} strokeWidth={2.4} />
        Settings
      </NavLink>
    </aside>
  );
}
