import 'dotenv/config';

export const env = {
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',
  port: parseInt(process.env.PORT || '4000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',

  // Text-to-speech (neural German audio). Optional — falls back to the OS voice if unset.
  ttsProvider: process.env.TTS_PROVIDER || 'openai',
  openaiKey: process.env.OPENAI_API_KEY || '',
  ttsVoice: process.env.TTS_VOICE || 'alloy',
  ttsModel: process.env.TTS_MODEL || 'gpt-4o-mini-tts',
};
