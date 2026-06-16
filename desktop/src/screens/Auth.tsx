import { useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, Sparkles, Trophy, Volume2 } from 'lucide-react';
import { useApp } from '../store/app';
import { Mascot } from '../components/Mascot';
import { Button } from '../components/ui/Button';

export function AuthScreen() {
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');

  const login = useApp((s) => s.login);
  const register = useApp((s) => s.register);
  const busy = useApp((s) => s.authBusy);
  const error = useApp((s) => s.authError);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (mode === 'login') await login(email, password);
    else await register(email, password, displayName || email.split('@')[0]);
  }

  return (
    <div className="flex h-full w-full bg-bg text-ink">
      {/* Brand panel */}
      <div className="relative hidden flex-1 overflow-hidden lg:flex" style={{ background: 'linear-gradient(150deg,#6157FF,#4A40E0 55%,#A855F7)' }}>
        <div className="absolute -left-16 top-10 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="relative z-10 flex flex-col justify-center gap-8 px-16 text-white">
          <Mascot mood="cheer" size={140} float />
          <div>
            <h1 className="font-display text-5xl font-extrabold leading-tight">Master German,<br />one step at a time.</h1>
            <p className="mt-4 max-w-md text-lg text-white/85">
              Bite-sized lessons, a smart review system, and just enough competition to keep you coming back. Willkommen
              bei Fuchs.
            </p>
          </div>
          <ul className="flex flex-col gap-3 text-white/90">
            {[
              { icon: Sparkles, t: '448 exercises across A1 & A2 — built by real curriculum' },
              { icon: Flame, t: 'Streaks, XP, hearts & daily goals to build the habit' },
              { icon: Trophy, t: 'Climb 10 leagues from Bronze to Diamond' },
              { icon: Volume2, t: 'Native German audio on every sentence' },
            ].map(({ icon: Icon, t }) => (
              <li key={t} className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                  <Icon size={18} />
                </span>
                <span className="font-semibold">{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Form */}
      <div className="flex flex-1 items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm"
        >
          <div className="mb-6 flex items-center gap-2 lg:hidden">
            <Mascot mood="happy" size={44} />
            <span className="font-display text-3xl font-extrabold text-brand">Fuchs</span>
          </div>

          <h2 className="font-display text-3xl font-extrabold">
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h2>
          <p className="mb-6 mt-1 text-muted">
            {mode === 'login' ? 'Pick up your streak where you left off.' : 'Start learning German in under a minute.'}
          </p>

          <form onSubmit={submit} className="flex flex-col gap-3">
            {mode === 'register' && (
              <input
                className="input-field"
                placeholder="Display name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={40}
              />
            )}
            <input
              className="input-field"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />
            <input
              className="input-field"
              type="password"
              placeholder="Password (min. 6 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />

            {error && <p className="rounded-xl bg-danger/10 px-3 py-2 text-sm font-semibold text-danger">{error}</p>}

            <Button type="submit" size="lg" fullWidth loading={busy} className="mt-1">
              {mode === 'login' ? 'Log in' : 'Get started'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            {mode === 'login' ? "Don't have an account?" : 'Already learning with us?'}{' '}
            <button
              onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
              className="font-extrabold text-brand hover:underline"
            >
              {mode === 'login' ? 'Sign up' : 'Log in'}
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
