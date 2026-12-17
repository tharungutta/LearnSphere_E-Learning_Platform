import { Router } from 'express';
import LessonProgress from '../models/LessonProgress.js';
import Enrollment from '../models/Enrollment.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { recordLearningActivity } from '../services/activityService.js';

const router = Router();
router.use(requireAuth);

router.get('/lessons/:lessonId', asyncHandler(async (req, res) => {
  const prog = await LessonProgress.findOne({ user: req.user._id, lesson: req.params.lessonId }).lean();
  res.json({ success: true, progress: prog || { positionSec: 0, durationSec: 0, completed: false, version: 0 } });
}));

router.put('/lessons/:lessonId', asyncHandler(async (req, res) => {
  const { courseId, positionSec = 0, durationSec = 0, deltaSec = 0, clientVersion = 0 } = req.body;
  if (!courseId) throw new AppError(400, 'courseId is required.');

  const existing = await LessonProgress.findOne({ user: req.user._id, lesson: req.params.lessonId });
  if (existing && clientVersion && existing.version > clientVersion) {
    return res.json({ success: true, progress: existing, staleIgnored: true });
  }

  const safePos = durationSec > 0 ? Math.min(Number(positionSec), Number(durationSec)) : Number(positionSec);
  const updated = await LessonProgress.findOneAndUpdate(
    { user: req.user._id, lesson: req.params.lessonId },
    {
      course: courseId,
      positionSec: Math.max(0, safePos),
      durationSec: Math.max(0, Number(durationSec)),
      lastWatchedAt: new Date(),
      $inc: { version: 1 },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await Enrollment.updateOne({ user: req.user._id, course: courseId }, { lastLessonId: req.params.lessonId, lastAccessedAt: new Date() });

  if (deltaSec >= 10) {
    await recordLearningActivity({
      userId: req.user._id,
      activityType: 'video_watch',
      sourceId: req.params.lessonId,
      idempotencyKey: `${req.user._id}:watch:${req.params.lessonId}:${Math.floor(Date.now() / 60000)}`,
      durationSeconds: Math.min(120, Number(deltaSec)),
    });
  }

  res.json({ success: true, progress: updated });
}));

router.get('/continue-learning', asyncHandler(async (req, res) => {
  const recent = await LessonProgress.find({ user: req.user._id })
    .sort('-lastWatchedAt')
    .limit(5)
    .populate('course', 'title slug thumbnail modules')
    .lean();

  const items = recent.filter((r) => r.course).map((r) => {
    const lesson = r.course.modules?.flatMap((m) => m.lessons).find((l) => String(l._id) === String(r.lesson));
    return {
      courseTitle: r.course.title,
      courseSlug: r.course.slug,
      thumbnail: r.course.thumbnail,
      lessonId: r.lesson,
      lessonTitle: lesson?.title || 'Resume Lesson',
      positionSec: r.positionSec,
      durationSec: r.durationSec,
      completed: r.completed,
      lastWatchedAt: r.lastWatchedAt,
    };
  });

  res.json({ success: true, items });
}));

export default router;
