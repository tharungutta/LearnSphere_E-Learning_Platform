import { env } from '../config/env.js';
export const notFound = (req, res) => res.status(404).json({ success: false, message: `No route for ${req.method} ${req.originalUrl}` });
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  let status = err.status || 500;
  let message = err.message;
  if (err.code === 11000) { status = 409; message = 'That value is already in use.'; }
  if (err.name === 'CastError') { status = 400; message = 'Invalid identifier.'; }
  if (status >= 500) { console.error(err); if (env.isProd && !err.expose) message = 'Something went wrong on our side.'; }
  res.status(status).json({ success: false, message, details: err.details });
}
