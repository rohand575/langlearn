import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useApp } from './store/app';
import { applyTheme, watchSystemTheme } from './lib/theme';
import { setSoundEnabled } from './lib/sound';
import { loadTtsConfig } from './lib/tts';
import { FullScreenLoader } from './components/ui/Spinner';
import { AppLayout } from './components/layout/AppLayout';
import { AuthScreen } from './screens/Auth';
import { Learn } from './screens/Learn';
import { Lesson } from './screens/Lesson';
import { Review } from './screens/Review';
import { Leaderboard } from './screens/Leaderboard';
import { Profile } from './screens/Profile';
import { Achievements } from './screens/Achievements';
import { Shop } from './screens/Shop';
import { Settings } from './screens/Settings';

export default function App() {
  const status = useApp((s) => s.status);
  const user = useApp((s) => s.user);
  const bootstrap = useApp((s) => s.bootstrap);

  useEffect(() => {
    bootstrap();
    watchSystemTheme(() => useApp.getState().user?.settings.theme ?? 'system');
  }, [bootstrap]);

  // Warm the neural-voice config once signed in (so audio is ready on first play).
  useEffect(() => {
    if (status === 'authed') loadTtsConfig(true);
  }, [status]);

  // Reflect user preferences (theme + sound) whenever they change.
  useEffect(() => {
    applyTheme(user?.settings.theme ?? 'system');
    setSoundEnabled(user?.settings.soundEnabled ?? true);
  }, [user?.settings.theme, user?.settings.soundEnabled]);

  if (status === 'loading') return <FullScreenLoader label="Loading Fuchs…" />;
  if (status === 'anon') return <AuthScreen />;

  return (
    <Routes>
      <Route path="/lesson/:lessonId" element={<Lesson />} />
      <Route path="/review" element={<Review />} />
      <Route element={<AppLayout />}>
        <Route index element={<Learn />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/achievements" element={<Achievements />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
