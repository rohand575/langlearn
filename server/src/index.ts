import express from 'express';
import cors from 'cors';
import { env } from './env';
import { authRouter } from './routes/auth.routes';
import { userRouter } from './routes/user.routes';
import { courseRouter } from './routes/course.routes';
import { lessonRouter } from './routes/lesson.routes';
import { reviewRouter } from './routes/review.routes';
import { leaderboardRouter } from './routes/leaderboard.routes';
import { profileRouter } from './routes/profile.routes';
import { ttsRouter } from './routes/tts.routes';

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'fuchs-server', time: new Date().toISOString() }));

app.use('/api/auth', authRouter);
app.use('/api', userRouter);
app.use('/api', courseRouter);
app.use('/api', lessonRouter);
app.use('/api', reviewRouter);
app.use('/api', leaderboardRouter);
app.use('/api', profileRouter);
app.use('/api', ttsRouter);

// 404
app.use((_req, res) => res.status(404).json({ error: 'Not found' }));

// Error handler
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[error]', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(env.port, () => {
  console.log(`\n  🦊  Fuchs API listening on http://localhost:${env.port}\n`);
});
