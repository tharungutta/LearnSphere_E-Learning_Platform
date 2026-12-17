import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { AppError } from '../utils/AppError.js';

export const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');
export const PRIVATE_UPLOAD_DIR = path.resolve(UPLOAD_DIR, 'private');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });
fs.mkdirSync(path.join(PRIVATE_UPLOAD_DIR, 'resumes'), { recursive: true });
fs.mkdirSync(path.join(PRIVATE_UPLOAD_DIR, 'certs'), { recursive: true });

const PUBLIC_MIMES = new Set([
  'image/jpeg', 'image/png', 'image/webp', 'image/gif',
  'application/pdf', 'text/plain', 'text/markdown', 'video/mp4', 'video/webm',
]);

const PRIVATE_DOC_MIMES = new Set([
  'application/pdf', 'image/jpeg', 'image/png', 'image/webp',
]);

function makeStorage(destDir) {
  return multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, destDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase().replace(/[^.a-z0-9]/g, '');
      cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
    },
  });
}

export const upload = multer({
  storage: makeStorage(UPLOAD_DIR),
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (PUBLIC_MIMES.has(file.mimetype)) return cb(null, true);
    cb(new AppError(400, 'Unsupported file type. Upload JPG, PNG, WEBP, PDF, or MP4.'));
  },
});

export function privateUpload(folder = 'certs') {
  const safeFolder = folder === 'resumes' ? 'resumes' : 'certs';
  return multer({
    storage: makeStorage(path.join(PRIVATE_UPLOAD_DIR, safeFolder)),
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      if (PRIVATE_DOC_MIMES.has(file.mimetype)) return cb(null, true);
      cb(new AppError(400, 'Unsupported document type. Upload PDF, JPG, PNG, or WEBP.'));
    },
  });
}
