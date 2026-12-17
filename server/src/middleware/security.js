import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

// Strict origin allowlist for state-changing requests (CSRF defence for cookie auth).
export function originGuard(req, _res, next) {
  const safe = ['GET', 'HEAD', 'OPTIONS'];
  if (safe.includes(req.method)) return next();
  const origin = req.headers.origin;
  if (!origin) return next(); // non-browser clients (curl, tests); cookies are SameSite=Lax anyway
  if (env.allowedOrigins.includes(origin)) return next();
  next(new AppError(403, `Origin ${origin} is not allowed. Add it to ALLOWED_ORIGINS in server/.env.`));
}

// Strip Mongo operator keys ($, .) from user input to block NoSQL injection.
export function sanitize(req, _res, next) {
  const clean = (o) => {
    if (!o || typeof o !== 'object') return;
    for (const k of Object.keys(o)) {
      if (k.startsWith('$') || k.includes('.')) delete o[k];
      else clean(o[k]);
    }
  };
  clean(req.body); clean(req.query); clean(req.params);
  next();
}
