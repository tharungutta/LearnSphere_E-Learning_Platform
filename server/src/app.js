import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import { env } from './config/env.js';
import { getDbStatus } from './config/db.js';
import { isAiConfigured } from './services/aiService.js';
import { originGuard, sanitize } from './middleware/security.js';
import { UPLOAD_DIR } from './middleware/upload.js';
import filesRoutes from './routes/files.js';
import { notFound, errorHandler } from './middleware/error.js';
import authRoutes from './routes/auth.js';
import courseRoutes from './routes/courses.js';
import learnRoutes from './routes/learn.js';
import meRoutes from './routes/me.js';
import verifyRoutes from './routes/verify.js';
import tutorRoutes from './routes/tutors.js';
import communityRoutes from './routes/community.js';
import instructorRoutes from './routes/instructor.js';
import adminRoutes from './routes/admin.js';
import aiRoutes from './routes/ai.js';
import playgroundRoutes from './routes/playground.js';
import sqlRoutes from './routes/sql.js';
import challengeRoutes from './routes/challenges.js';
import flashcardRoutes from './routes/flashcards.js';
import roadmapRoutes from './routes/roadmaps.js';
import activityRoutes from './routes/activity.js';
import progressRoutes from './routes/progress.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(helmet({ crossOriginResourcePolicy: false }));
  app.use(cors({ origin: env.allowedOrigins, credentials: true }));
  app.use(express.json({ limit: '500kb' }));
  app.use(cookieParser());
  if (!env.isProd) app.use(morgan('dev'));
  app.use('/uploads', (req, res, next) => {
    if (req.path.startsWith('/private')) {
      return res.status(403).json({ success: false, message: 'Private documents require authenticated access.' });
    }
    return next();
  }, express.static(UPLOAD_DIR));
  app.use('/api', rateLimit({ windowMs: 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }));
  app.use('/api', originGuard, sanitize);
  app.get('/api/health', (_req, res) => {
    const db = getDbStatus();
    res.status(db.connected ? 200 : 503).json({
      success: db.connected,
      status: db.connected ? 'ok' : 'degraded',
      brand: 'LearnSphere',
      db,
      integrations: {
        ai: isAiConfigured(),
        codeExec: env.enableCodeExec,
        googleOAuth: Boolean(env.googleClientId),
      },
    });
  });
  app.use('/api/files', filesRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/courses', courseRoutes);
  app.use('/api/learn', learnRoutes);
  app.use('/api/me', meRoutes);
  app.use('/api/verify', verifyRoutes);
  app.use('/api/tutors', tutorRoutes);
  app.use('/api/community', communityRoutes);
  app.use('/api/instructor', instructorRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/playground', playgroundRoutes);
  app.use('/api/sql', sqlRoutes);
  app.use('/api/challenges', challengeRoutes);
  app.use('/api/flashcards', flashcardRoutes);
  app.use('/api/roadmaps', roadmapRoutes);
  app.use('/api/activity', activityRoutes);
  app.use('/api/progress', progressRoutes);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
