import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import User from '../models/User.js';
import { AppError, asyncHandler } from '../utils/AppError.js';

export const COOKIE = 'ls_token';
export const REFRESH_COOKIE = 'ls_refresh';

export function signToken(user) {
  return jwt.sign({ sub: String(user._id), role: user.role }, env.jwtSecret, { expiresIn: '2h' });
}

export function hashRefresh(raw) {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

export async function issueSessionTokens(res, user) {
  const accessToken = signToken(user);
  const rawRefresh = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashRefresh(rawRefresh);
  const expiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  const active = (user.refreshTokens || []).filter((t) => t.expiresAt > new Date()).slice(-4);
  user.refreshTokens = [...active, { tokenHash, expiresAt }];
  await user.save();
  setAuthCookie(res, accessToken);
  res.cookie(REFRESH_COOKIE, rawRefresh, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? 'none' : 'lax',
    maxAge: 14 * 24 * 60 * 60 * 1000,
    path: '/',
  });
  return accessToken;
}

export function setAuthCookie(res, token) {
  res.cookie(COOKIE, token, {
    httpOnly: true, secure: env.isProd, sameSite: env.isProd ? 'none' : 'lax',
    maxAge: 2 * 60 * 60 * 1000, path: '/',
  });
}

export function clearAuthCookies(res) {
  res.clearCookie(COOKIE, { path: '/' });
  res.clearCookie(REFRESH_COOKIE, { path: '/' });
}

async function loadUser(req) {
  const header = req.headers.authorization;
  const token = req.cookies?.[COOKIE] || (header?.startsWith('Bearer ') ? header.slice(7) : null);
  if (!token) return null;
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(payload.sub);
    return user && user.status !== 'suspended' ? user : null;
  } catch { return null; }
}

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const user = await loadUser(req);
  if (!user) throw new AppError(401, 'Please sign in to continue.');
  req.user = user;
  next();
});

export const optionalAuth = asyncHandler(async (req, _res, next) => {
  req.user = await loadUser(req);
  next();
});

export const requireRole = (...roles) => (req, _res, next) =>
  roles.includes(req.user?.role) ? next() : next(new AppError(403, 'You do not have permission to do that.'));
