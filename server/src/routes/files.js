import fs from 'node:fs/promises';
import path from 'node:path';
import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { PRIVATE_UPLOAD_DIR } from '../middleware/upload.js';
import User from '../models/User.js';
import { AppError, asyncHandler } from '../utils/AppError.js';

const router = Router();
router.use(requireAuth);

router.get('/private/:folder/:filename', asyncHandler(async (req, res) => {
  const { folder, filename } = req.params;
  if (!['certs', 'resumes'].includes(folder)) throw new AppError(400, 'Invalid document folder.');
  const safeName = path.basename(filename);
  const fullPath = path.resolve(PRIVATE_UPLOAD_DIR, folder, safeName);
  if (!fullPath.startsWith(path.resolve(PRIVATE_UPLOAD_DIR, folder))) {
    throw new AppError(400, 'Invalid file path.');
  }

  const expectedUrl = `/api/files/private/${folder}/${safeName}`;
  const isAdmin = req.user.role === 'admin';
  const ownsFile = req.user.certFile === expectedUrl || req.user.resumeFile === expectedUrl;

  if (!isAdmin && !ownsFile) {
    // Also check if admin is viewing an instructor cert stored on another user
    throw new AppError(403, 'You are not authorized to access this private document.');
  }

  try {
    await fs.access(fullPath);
  } catch {
    throw new AppError(404, 'Private document not found.');
  }

  res.sendFile(fullPath);
}));

/* List instructor qualification file metadata safely for admins */
router.get('/instructor-cert/:userId', asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin' && String(req.user._id) !== req.params.userId) {
    throw new AppError(403, 'Forbidden.');
  }
  const target = await User.findById(req.params.userId).select('certFile name').lean();
  if (!target?.certFile) throw new AppError(404, 'No qualification certificate on file.');
  res.json({ success: true, certFile: target.certFile, ownerName: target.name });
}));

export default router;
