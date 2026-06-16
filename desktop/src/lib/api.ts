import type {
  User, CourseTree, SkillDetail, LessonDetail, LessonRewards,
  ReviewQueue, Leaderboard, Achievement, Stats,
} from './types';

export const API_BASE = 'http://localhost:4000/api';

let authToken: string | null = null;
export function setToken(token: string | null) {
  authToken = token;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new ApiError('Cannot reach the Fuchs server. Is it running on port 4000?', 0);
  }

  const text = await res.text();
  const body = text ? JSON.parse(text) : {};
  if (!res.ok) {
    throw new ApiError(body?.error || `Request failed (${res.status})`, res.status);
  }
  return body as T;
}

export const api = {
  register: (email: string, password: string, displayName: string) =>
    request<{ token: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, displayName }),
    }),
  login: (email: string, password: string) =>
    request<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  me: () => request<{ user: User }>('/me'),
  course: () => request<CourseTree>('/course'),
  skill: (id: string) => request<{ skill: SkillDetail }>(`/skills/${id}`),
  lesson: (id: string) => request<{ lesson: LessonDetail }>(`/lessons/${id}`),
  completeLesson: (id: string, payload: { correct: number; total: number; wrong: number }) =>
    request<{ user: User; rewards: LessonRewards }>(`/lessons/${id}/complete`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  review: () => request<ReviewQueue>('/review'),
  submitReview: (results: { cardId: string; correct: boolean; hard?: boolean }[]) =>
    request<{ user: User; rewards: { xp: number; gems: number; correct: number; total: number } }>('/review/submit', {
      method: 'POST',
      body: JSON.stringify({ results }),
    }),

  leaderboard: () => request<Leaderboard>('/leaderboard'),
  achievements: () => request<{ achievements: Achievement[] }>('/achievements'),
  stats: () => request<Stats>('/stats'),

  updateSettings: (patch: Partial<{ soundEnabled: boolean; theme: string; reducedMotion: boolean; displayName: string; avatarSeed: string }>) =>
    request<{ user: User }>('/me/settings', { method: 'PATCH', body: JSON.stringify(patch) }),
  updateGoal: (dailyGoalXp: number) =>
    request<{ user: User }>('/me/goal', { method: 'PATCH', body: JSON.stringify({ dailyGoalXp }) }),

  // --- Neural text-to-speech ---
  ttsVoices: () =>
    request<{ enabled: boolean; provider: string; default: string; voices: { id: string; label: string }[] }>(
      '/tts/voices'
    ),
  ttsAudio: async (text: string, voice?: string): Promise<Blob> => {
    const qs = new URLSearchParams({ text });
    if (voice) qs.set('voice', voice);
    const res = await fetch(`${API_BASE}/tts?${qs.toString()}`, {
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
    });
    if (!res.ok) throw new ApiError(`TTS request failed (${res.status})`, res.status);
    return res.blob();
  },
  refillHearts: () => request<{ user: User }>('/me/hearts/refill', { method: 'POST' }),
  buyFreeze: () => request<{ user: User }>('/me/freeze/buy', { method: 'POST' }),
};
