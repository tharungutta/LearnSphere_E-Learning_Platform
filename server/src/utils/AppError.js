export class AppError extends Error {
  constructor(status, message, details, expose = false) {
    super(message);
    this.status = status;
    this.details = details;
    this.expose = Boolean(expose);
  }
}
export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
