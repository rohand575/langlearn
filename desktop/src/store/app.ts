import { create } from 'zustand';
import { api, setToken, ApiError } from '../lib/api';
import type { User } from '../lib/types';

const TOKEN_KEY = 'fuchs.token';

interface AppState {
  token: string | null;
  user: User | null;
  status: 'loading' | 'authed' | 'anon';
  authError: string | null;
  authBusy: boolean;

  bootstrap: () => Promise<void>;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, displayName: string) => Promise<boolean>;
  logout: () => void;
  setUser: (user: User) => void;
  refreshUser: () => Promise<void>;
}

export const useApp = create<AppState>((set, get) => ({
  token: null,
  user: null,
  status: 'loading',
  authError: null,
  authBusy: false,

  bootstrap: async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      set({ status: 'anon' });
      return;
    }
    setToken(token);
    try {
      const { user } = await api.me();
      set({ token, user, status: 'authed' });
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
      set({ token: null, user: null, status: 'anon' });
    }
  },

  login: async (email, password) => {
    set({ authBusy: true, authError: null });
    try {
      const { token, user } = await api.login(email, password);
      localStorage.setItem(TOKEN_KEY, token);
      setToken(token);
      set({ token, user, status: 'authed', authBusy: false });
      return true;
    } catch (err) {
      set({ authError: err instanceof ApiError ? err.message : 'Login failed', authBusy: false });
      return false;
    }
  },

  register: async (email, password, displayName) => {
    set({ authBusy: true, authError: null });
    try {
      const { token, user } = await api.register(email, password, displayName);
      localStorage.setItem(TOKEN_KEY, token);
      setToken(token);
      set({ token, user, status: 'authed', authBusy: false });
      return true;
    } catch (err) {
      set({ authError: err instanceof ApiError ? err.message : 'Registration failed', authBusy: false });
      return false;
    }
  },

  logout: () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    set({ token: null, user: null, status: 'anon' });
  },

  setUser: (user) => set({ user }),

  refreshUser: async () => {
    if (!get().token) return;
    try {
      const { user } = await api.me();
      set({ user });
    } catch {
      /* ignore transient errors */
    }
  },
}));
