import { Router } from 'express';
import { requireAuth } from '../auth';
import { env } from '../env';
import { synthesize, ttsEnabled, resolveVoice, TTS_VOICES } from '../services/tts';

export const ttsRouter = Router();
ttsRouter.use(requireAuth);

// Tells the client whether neural audio is available, and which voices to offer.
ttsRouter.get('/tts/voices', (_req, res) => {
  const enabled = ttsEnabled();
  res.json({
    enabled,
    provider: env.ttsProvider,
    default: env.ttsVoice,
    voices: enabled ? TTS_VOICES : [],
  });
});

// Returns MP3 audio for a German phrase (served from cache when possible).
ttsRouter.get('/tts', async (req, res) => {
  const text = String(req.query.text || '').slice(0, 600).trim();
  const voice = resolveVoice(req.query.voice ? String(req.query.voice) : undefined);
  if (!text) return res.status(400).json({ error: 'Missing text.' });
  if (!ttsEnabled()) return res.status(503).json({ error: 'Neural TTS is not configured.' });

  try {
    const audio = await synthesize(text, voice);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.send(audio);
  } catch (err: any) {
    res.status(502).json({ error: err?.message || 'TTS failed.' });
  }
});
