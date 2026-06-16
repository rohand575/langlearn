import { useEffect, useState, type ReactNode } from 'react';
import { LogOut, Volume2 } from 'lucide-react';
import { api, ApiError } from '../lib/api';
import { useApp } from '../store/app';
import { Card, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Avatar } from '../components/ui/Avatar';
import { cn } from '../lib/cn';
import { loadTtsConfig, getVoice, setVoice, speakGerman } from '../lib/tts';

const VOICE_SAMPLE = 'Guten Tag! Ich lerne Deutsch mit Fuchs.';

const AVATAR_SEEDS = ['fox', 'owl', 'bear', 'cat', 'panda', 'deer', 'rabbit', 'wolf', 'koala', 'tiger'];
const GOAL_OPTIONS = [10, 20, 30, 50];
const THEMES: { value: 'system' | 'light' | 'dark'; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export function Settings() {
  const user = useApp((s) => s.user)!;
  const setUser = useApp((s) => s.setUser);
  const logout = useApp((s) => s.logout);

  const [name, setName] = useState(user.displayName);
  const [savingName, setSavingName] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tts, setTts] = useState<{ enabled: boolean; voices: { id: string; label: string }[] }>({
    enabled: false,
    voices: [],
  });
  const [voice, setVoiceState] = useState(getVoice());

  useEffect(() => {
    setName(user.displayName);
  }, [user.displayName]);

  useEffect(() => {
    loadTtsConfig().then((c) => {
      setTts({ enabled: c.enabled, voices: c.voices });
      setVoiceState(getVoice());
    });
  }, []);

  function chooseVoice(v: string) {
    setVoice(v);
    setVoiceState(v);
    speakGerman(VOICE_SAMPLE);
  }

  async function run(fn: () => Promise<{ user: typeof user }>) {
    setError(null);
    try {
      const { user: next } = await fn();
      setUser(next);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Try again.');
    }
  }

  async function saveName() {
    const trimmed = name.trim();
    if (!trimmed || trimmed === user.displayName) return;
    setSavingName(true);
    await run(() => api.updateSettings({ displayName: trimmed }));
    setSavingName(false);
  }

  return (
    <div>
      <h1 className="mb-6 font-display text-3xl font-extrabold text-ink">Settings</h1>

      {error && (
        <div className="mb-4 rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm font-bold text-danger">
          {error}
        </div>
      )}

      {/* Profile */}
      <Card className="mb-4">
        <CardTitle className="mb-4">Profile</CardTitle>

        <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-subtle">
          Display name
        </label>
        <div className="mb-5 flex gap-2">
          <input
            value={name}
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && saveName()}
            className="input-field"
          />
          <Button
            onClick={saveName}
            loading={savingName}
            disabled={!name.trim() || name.trim() === user.displayName}
          >
            Save
          </Button>
        </div>

        <label className="mb-2 block text-xs font-extrabold uppercase tracking-wide text-subtle">
          Avatar
        </label>
        <div className="flex flex-wrap gap-2.5">
          {AVATAR_SEEDS.map((seed) => {
            const selected = user.avatarSeed === seed;
            return (
              <button
                key={seed}
                onClick={() => !selected && run(() => api.updateSettings({ avatarSeed: seed }))}
                className={cn(
                  'rounded-full p-1 transition-all',
                  selected ? 'ring-2 ring-brand ring-offset-2 ring-offset-surface' : 'opacity-70 hover:opacity-100'
                )}
                title={seed}
              >
                <Avatar name={user.displayName} seed={seed} size={44} />
              </button>
            );
          })}
        </div>
      </Card>

      {/* Daily goal */}
      <Card className="mb-4">
        <CardTitle className="mb-1">Daily goal</CardTitle>
        <p className="mb-4 text-sm text-muted">How much XP do you want to earn each day?</p>
        <Segmented
          options={GOAL_OPTIONS.map((n) => ({ value: n, label: `${n} XP` }))}
          value={user.dailyGoalXp}
          onSelect={(n) => run(() => api.updateGoal(n))}
        />
      </Card>

      {/* Appearance */}
      <Card className="mb-4">
        <CardTitle className="mb-4">Appearance</CardTitle>

        <label className="mb-2 block text-xs font-extrabold uppercase tracking-wide text-subtle">
          Theme
        </label>
        <div className="mb-5">
          <Segmented
            options={THEMES}
            value={user.settings.theme}
            onSelect={(theme) => run(() => api.updateSettings({ theme }))}
          />
        </div>

        <ToggleRow
          label="Sound effects"
          description="Play taps and chimes during lessons."
          checked={user.settings.soundEnabled}
          onToggle={() => run(() => api.updateSettings({ soundEnabled: !user.settings.soundEnabled }))}
        />
        <div className="my-3 h-px bg-line" />
        <ToggleRow
          label="Reduce motion"
          description="Minimize animations across the app."
          checked={user.settings.reducedMotion}
          onToggle={() => run(() => api.updateSettings({ reducedMotion: !user.settings.reducedMotion }))}
        />
      </Card>

      {/* Pronunciation */}
      <Card className="mb-4">
        <CardTitle className="mb-1">Pronunciation</CardTitle>
        <p className="mb-4 text-sm text-muted">The German voice used for audio across lessons and review.</p>
        {tts.enabled ? (
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-subtle">
                Neural voice
              </label>
              <select value={voice} onChange={(e) => chooseVoice(e.target.value)} className="input-field cursor-pointer">
                {tts.voices.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
            <Button variant="outline" onClick={() => speakGerman(VOICE_SAMPLE)}>
              <Volume2 size={16} /> Preview
            </Button>
          </div>
        ) : (
          <div className="rounded-2xl border border-gold/40 bg-gold/12 px-4 py-3 text-sm leading-relaxed text-ink">
            Natural neural voices are <b>off</b>, so your computer's built-in German voice is used. To enable
            native-sounding audio, add your <code className="rounded bg-surface2 px-1">OPENAI_API_KEY</code> to{' '}
            <code className="rounded bg-surface2 px-1">server/.env</code> and restart the app.
          </div>
        )}
      </Card>

      {/* Account */}
      <Card>
        <CardTitle className="mb-4">Account</CardTitle>
        <div className="mb-5">
          <div className="text-xs font-extrabold uppercase tracking-wide text-subtle">Email</div>
          <div className="font-bold text-ink">{user.email}</div>
        </div>
        <Button variant="danger" onClick={logout}>
          <LogOut size={16} /> Log out
        </Button>
      </Card>
    </div>
  );
}

function Segmented<T extends string | number>({
  options,
  value,
  onSelect,
}: {
  options: { value: T; label: string }[];
  value: T;
  onSelect: (value: T) => void;
}) {
  return (
    <div className="flex gap-1.5 rounded-2xl border-2 border-line bg-surface2 p-1.5">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={String(opt.value)}
            onClick={() => !active && onSelect(opt.value)}
            className={cn(
              'flex-1 rounded-xl py-2 text-sm font-extrabold transition-colors',
              active ? 'bg-brand text-white shadow-card' : 'text-muted hover:text-ink'
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onToggle,
}: {
  label: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <div className="font-bold text-ink">{label}</div>
        <div className="text-sm text-muted">{description}</div>
      </div>
      <Toggle checked={checked} onToggle={onToggle} />
    </div>
  );
}

function Toggle({ checked, onToggle }: { checked: boolean; onToggle: () => void }): ReactNode {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className={cn(
        'relative h-7 w-12 shrink-0 rounded-full transition-colors',
        checked ? 'bg-brand' : 'bg-line'
      )}
    >
      <span
        className={cn(
          'absolute top-1 h-5 w-5 rounded-full bg-white shadow-card transition-all',
          checked ? 'left-6' : 'left-1'
        )}
      />
    </button>
  );
}
