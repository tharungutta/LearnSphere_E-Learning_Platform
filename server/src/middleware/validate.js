import { AppError } from '../utils/AppError.js';
export const validate = (schema, part = 'body') => (req, _res, next) => {
  const r = schema.safeParse(req[part]);
  if (!r.success) {
    const details = r.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
    return next(new AppError(422, details[0]?.message || 'Invalid input', details));
  }
  req[part] = r.data;
  next();
};
