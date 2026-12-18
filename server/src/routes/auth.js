import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { env } from '../config/env.js';
import fs from 'node:fs/promises';
import path from 'node:path';
import { validate } from '../middleware/validate.js';
import { upload, PRIVATE_UPLOAD_DIR } from '../middleware/upload.js';
import {
  requireAuth, issueSessionTokens, clearAuthCookies,
  REFRESH_COOKIE, hashRefresh,
} from '../middleware/auth.js';
import { registerSchema, loginSchema, onboardingSchema, googleAuthSchema } from '../utils/validators.js';
import { AppError, asyncHandler } from '../utils/AppError.js';

const router = Router();
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Try again in a few minutes.' },
});

async function ensureWelcomeNotification(userId) {
  const count = await Notification.countDocuments({ user: userId });
  if (count === 0) {
    await Notification.create({
      user: userId,
      type: 'welcome',
      title: 'Welcome to LearnSphere',
      body: 'Complete your learning interests to receive tailored course recommendations.',
    });
  }
}

router.post('/register', limiter, validate(registerSchema), asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  if (await User.exists({ email })) throw new AppError(409, 'An account with this email already exists.');
  const user = await User.create({
    name, email, password, role,
    status: role === 'instructor' ? 'pending' : 'active',
  });
  await ensureWelcomeNotification(user._id);
  const token = await issueSessionTokens(res, user);
  res.status(201).json({ success: true, token, user: user.toPublic() });
}));

router.post(
  '/instructors/register',
  limiter,
  upload.fields([{ name: 'avatar', maxCount: 1 }, { name: 'certificate', maxCount: 1 }]),
  asyncHandler(async (req, res) => {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const specialty = String(req.body.specialty || '').trim();
    const headline = String(req.body.headline || 'Verified Educator').trim();
    const bio = String(req.body.bio || '').trim();
    const experienceYears = Number(req.body.experienceYears || 1);

    if (name.length < 2) throw new AppError(400, 'Enter your full name.');
    if (!email.includes('@')) throw new AppError(400, 'Enter a valid email address.');
    if (password.length < 8) throw new AppError(400, 'Password must be at least 8 characters.');
    if (await User.exists({ email })) throw new AppError(409, 'An account with this email already exists.');

    const avatarFile = req.files?.avatar?.[0];
    const certFile = req.files?.certificate?.[0];
    let certUrl = '';
    if (certFile) {
      const dest = path.join(PRIVATE_UPLOAD_DIR, 'certs', certFile.filename);
      await fs.rename(certFile.path, dest);
      certUrl = `/api/files/private/certs/${certFile.filename}`;
    }

    const user = await User.create({
      name,
      email,
      password,
      role: 'instructor',
      status: 'pending',
      specialty: specialty || 'Full-Stack Engineering',
      experienceYears: Number.isFinite(experienceYears) ? experienceYears : 1,
      headline,
      bio,
      avatar: avatarFile ? `/uploads/${avatarFile.filename}` : '',
      certFile: certUrl,
      onboarded: true,
    });

    await Notification.create({
      user: user._id,
      type: 'welcome',
      title: 'Application submitted for review',
      body: 'Our admin team is reviewing your qualification certificate. Publishing unlocks upon approval.',
    });

    const token = await issueSessionTokens(res, user);
    res.status(201).json({ success: true, token, user: user.toPublic() });
  })
);

router.post('/login', limiter, validate(loginSchema), asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+password');
  const ok = user && await user.verifyPassword(req.body.password);
  if (!ok) throw new AppError(401, 'Email or password is incorrect.');
  if (user.status === 'suspended') throw new AppError(403, 'This account is suspended. Contact support.');
  if (req.body.expectedRole && user.role !== req.body.expectedRole) {
    throw new AppError(403, `This portal is for ${req.body.expectedRole}s. Please use the ${user.role} login page.`);
  }
  const token = await issueSessionTokens(res, user);
  res.json({ success: true, token, user: user.toPublic() });
}));

router.post('/refresh', asyncHandler(async (req, res) => {
  const raw = req.cookies?.[REFRESH_COOKIE];
  if (!raw) throw new AppError(401, 'Session expired. Please sign in again.');
  const tokenHash = hashRefresh(raw);
  const user = await User.findOne({
    'refreshTokens.tokenHash': tokenHash,
    'refreshTokens.expiresAt': { $gt: new Date() },
  });
  if (!user || user.status === 'suspended') {
    clearAuthCookies(res);
    throw new AppError(401, 'Session expired. Please sign in again.');
  }
  user.refreshTokens = user.refreshTokens.filter((t) => t.tokenHash !== tokenHash);
  const token = await issueSessionTokens(res, user);
  res.json({ success: true, token, user: user.toPublic() });
}));

router.get('/google/config', (_req, res) => {
  res.json({ success: true, clientId: env.googleClientId || null, enabled: true, mode: env.googleClientId ? 'oauth' : 'local' });
});

router.post('/google', limiter, validate(googleAuthSchema), asyncHandler(async (req, res) => {
  let profile;
  if (req.body.credential) {
    if (!env.googleClientId) throw new AppError(400, 'Google OAuth Client ID is not configured on the server.');
    const tokenRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(req.body.credential)}`);
    const data = await tokenRes.json();
    if (!tokenRes.ok || data.aud !== env.googleClientId || data.email_verified !== 'true') {
      throw new AppError(401, 'Could not verify Google account token.');
    }
    profile = {
      googleId: data.sub,
      email: String(data.email).toLowerCase(),
      name: data.name || data.email.split('@')[0],
      avatar: data.picture || '',
    };
  } else {
    if (env.googleClientId) throw new AppError(403, 'Local Google login is disabled when GOOGLE_CLIENT_ID is active.');
    const { name, email, avatar } = req.body.demoProfile;
    profile = { googleId: `google-local-${email}`, email, name, avatar: avatar || '' };
  }

  let user = await User.findOne({ $or: [{ googleId: profile.googleId }, { email: profile.email }] });
  let isNew = false;
  if (!user) {
    isNew = true;
    user = await User.create({
      name: profile.name,
      email: profile.email,
      authProvider: 'google',
      googleId: profile.googleId,
      avatar: profile.avatar,
      role: 'student',
      status: 'active',
      onboarded: false,
    });
  } else {
    if (user.status === 'suspended') throw new AppError(403, 'This account is suspended. Contact support.');
    if (!user.googleId) user.googleId = profile.googleId;
    if (!user.avatar && profile.avatar) user.avatar = profile.avatar;
    await user.save();
  }
  if (isNew) await ensureWelcomeNotification(user._id);
  const token = await issueSessionTokens(res, user);
  res.json({ success: true, token, user: user.toPublic() });
}));

router.post('/logout', asyncHandler(async (req, res) => {
  const raw = req.cookies?.[REFRESH_COOKIE];
  if (raw) {
    const tokenHash = hashRefresh(raw);
    await User.updateOne({ 'refreshTokens.tokenHash': tokenHash }, { $pull: { refreshTokens: { tokenHash } } });
  }
  clearAuthCookies(res);
  res.json({ success: true });
}));

router.get('/me', requireAuth, (req, res) => res.json({ success: true, user: req.user.toPublic() }));

router.put('/onboarding', requireAuth, validate(onboardingSchema), asyncHandler(async (req, res) => {
  req.user.interests = req.body.interests;
  req.user.goal = req.body.goal;
  req.user.onboarded = true;
  await req.user.save();
  res.json({ success: true, user: req.user.toPublic() });
}));

export default router;
