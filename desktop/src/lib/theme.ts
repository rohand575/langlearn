export type ThemePref = 'system' | 'light' | 'dark';

export function applyTheme(pref: ThemePref) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const dark = pref === 'dark' || (pref === 'system' && prefersDark);
  root.classList.toggle('dark', dark);
}

let mediaListener: ((e: MediaQueryListEvent) => void) | null = null;

export function watchSystemTheme(getPref: () => ThemePref) {
  if (typeof window === 'undefined') return;
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  if (mediaListener) mq.removeEventListener('change', mediaListener);
  mediaListener = () => {
    if (getPref() === 'system') applyTheme('system');
  };
  mq.addEventListener('change', mediaListener);
}
