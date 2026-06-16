// German text-to-speech.
// Primary: neural audio from the backend (/tts), cached on disk server-side and
// as blob URLs client-side. Fallback: the OS voice via the Web Speech API.

import { api } from './api';

interface TtsConfig {
  enabled: boolean;
  voices: { id: string; label: string }[];
  default: string;
}

const VOICE_KEY = 'fuchs.ttsVoice';
let config: TtsConfig | null = null;
let configPromise: Promise<TtsConfig> | null = null;
const blobCache = new Map<string, string>();
let currentAudio: HTMLAudioElement | null = null;

export function loadTtsConfig(force = false): Promise<TtsConfig> {
  if (force) {
    config = null;
    configPromise = null;
  }
  if (config) return Promise.resolve(config);
  if (!configPromise) {
    configPromise = api
      .ttsVoices()
      .then((c) => {
        config = c;
        return c;
      })
      .catch(() => {
        config = { enabled: false, voices: [], default: 'alloy' };
        return config;
      });
  }
  return configPromise;
}

export function ttsConfig(): TtsConfig | null {
  return config;
}
export function isCloudEnabled(): boolean {
  return config?.enabled ?? false;
}
export function getVoices(): { id: string; label: string }[] {
  return config?.voices ?? [];
}
export function getVoice(): string {
  return localStorage.getItem(VOICE_KEY) || config?.default || 'alloy';
}
export function setVoice(v: string) {
  localStorage.setItem(VOICE_KEY, v);
}

export function ttsAvailable(): boolean {
  return (typeof window !== 'undefined' && !!window.speechSynthesis) || isCloudEnabled();
}

export function stopSpeaking() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
}

export async function speakGerman(text: string, opts: { slow?: boolean } = {}) {
  stopSpeaking();
  const cfg = await loadTtsConfig();

  if (cfg.enabled) {
    try {
      const voice = getVoice();
      const key = `${voice}|${text}`;
      let url = blobCache.get(key);
      if (!url) {
        const blob = await api.ttsAudio(text, voice);
        url = URL.createObjectURL(blob);
        blobCache.set(key, url);
      }
      const audio = new Audio(url);
      audio.playbackRate = opts.slow ? 0.7 : 1;
      currentAudio = audio;
      await audio.play();
      return;
    } catch {
      // fall through to the OS voice
    }
  }
  webSpeechFallback(text, opts.slow);
}

// ---------------- Web Speech fallback ----------------

let germanVoice: SpeechSynthesisVoice | null = null;
function pickVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  germanVoice =
    voices.find((v) => /de[-_]DE/i.test(v.lang) && /google|natural|premium|online|enhanced/i.test(v.name)) ||
    voices.find((v) => /^de/i.test(v.lang)) ||
    null;
  return germanVoice;
}
if (typeof window !== 'undefined' && window.speechSynthesis) {
  pickVoice();
  window.speechSynthesis.onvoiceschanged = () => pickVoice();
}

function webSpeechFallback(text: string, slow?: boolean) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'de-DE';
  u.rate = slow ? 0.6 : 0.95;
  const voice = germanVoice || pickVoice();
  if (voice) u.voice = voice;
  synth.speak(u);
}
