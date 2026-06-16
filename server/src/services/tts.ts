import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { env } from '../env';

// On-disk cache for generated audio. The curriculum text is fixed, so each
// phrase is synthesized at most once and then served instantly (and offline).
const CACHE_DIR = path.resolve(__dirname, '../../.cache/tts');

// Voices supported by OpenAI's speech models. All render German well; some are
// warmer/brighter than others. Labels are hints, not language-specific.
export const TTS_VOICES = [
  { id: 'alloy', label: 'Alloy — neutral' },
  { id: 'ash', label: 'Ash — warm' },
  { id: 'ballad', label: 'Ballad — soft' },
  { id: 'coral', label: 'Coral — bright' },
  { id: 'echo', label: 'Echo — calm' },
  { id: 'fable', label: 'Fable — storyteller' },
  { id: 'nova', label: 'Nova — clear' },
  { id: 'onyx', label: 'Onyx — deep' },
  { id: 'sage', label: 'Sage — gentle' },
  { id: 'shimmer', label: 'Shimmer — light' },
  { id: 'verse', label: 'Verse — expressive' },
];

const VALID_VOICES = new Set(TTS_VOICES.map((v) => v.id));

export function ttsEnabled(): boolean {
  return env.ttsProvider === 'openai' && !!env.openaiKey;
}

export function resolveVoice(voice?: string): string {
  return voice && VALID_VOICES.has(voice) ? voice : env.ttsVoice;
}

function cacheKey(text: string, voice: string, model: string): string {
  return crypto.createHash('sha1').update(`${model}|${voice}|${text}`).digest('hex');
}

/** Returns the cache file path for a phrase, creating the cache dir if needed. */
function cachePath(text: string, voice: string, model: string): string {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  return path.join(CACHE_DIR, `${cacheKey(text, voice, model)}.mp3`);
}

export function isCached(text: string, voice: string): boolean {
  return fs.existsSync(cachePath(text, resolveVoice(voice), env.ttsModel));
}

/** Synthesize (or load from cache) MP3 audio for German `text`. */
export async function synthesize(text: string, voice?: string): Promise<Buffer> {
  const v = resolveVoice(voice);
  const model = env.ttsModel;
  const file = cachePath(text, v, model);

  if (fs.existsSync(file)) return fs.readFileSync(file);
  if (!ttsEnabled()) throw new Error('TTS is not configured (set OPENAI_API_KEY in server/.env).');

  const body: Record<string, unknown> = {
    model,
    voice: v,
    input: text,
    response_format: 'mp3',
  };
  // The `instructions` field steers accent/pacing and is supported by the
  // gpt-4o based speech models (ignored by older tts-1).
  if (model.startsWith('gpt-4o')) {
    body.instructions =
      'Speak as a friendly native German teacher using clear, standard Hochdeutsch pronunciation at a natural, moderate pace.';
  }

  const res = await fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.openaiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`OpenAI TTS request failed (${res.status}): ${detail.slice(0, 200)}`);
  }

  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(file, buf);
  return buf;
}
