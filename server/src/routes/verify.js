import { Router } from 'express';
import Certificate from '../models/Certificate.js';
import { AppError, asyncHandler } from '../utils/AppError.js';

const router = Router();

router.get('/:code', asyncHandler(async (req, res) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  const cert = await Certificate.findOne({ code }).lean();
  if (!cert) throw new AppError(404, `No credential found matching code "${code}".`);
  res.json({
    success: true,
    certificate: {
      code: cert.code,
      recipientName: cert.recipientName,
      courseTitle: cert.courseTitle,
      instructorName: cert.instructorName,
      scorePercent: cert.scorePercent,
      issuedAt: cert.issuedAt,
    },
  });
}));

export default router;
