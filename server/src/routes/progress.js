import { Router } from 'express';
import mongoose from 'mongoose';
import LessonProgress from '../models/LessonProgress.js';
import Enrollment from '../models/Enrollment.js';
import Course from '../models/Course.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import Activity from '../models/Activity.js';
import { dayKey } from '../utils/progress.js';
import { recordLearningActivity } from '../services/activityService.js';

const router = Router();
router.use(requireAuth);

router.get('/lessons/:lessonId', asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.lessonId)) throw new AppError(400, 'Invalid lesson ID.');
  const prog = await LessonProgress.findOne({ user: req.user._id, lesson: req.params.lessonId }).lean();
  res.json({ success: true, progress: prog || { positionSec: 0, durationSec: 0, completed: false, version: 0 } });
}));

router.put('/lessons/:lessonId', asyncHandler(async (req, res) => {
  const { courseId, positionSec = 0, durationSec = 0, deltaSec = 0, clientVersion = 0 } = req.body;
  if (!courseId || !mongoose.isValidObjectId(courseId) || !mongoose.isValidObjectId(req.params.lessonId)) {
    throw new AppError(400, 'Valid courseId and lessonId are required.');
  }

  const enrollment = await Enrollment.findOne({ user: req.user._id, course: courseId });
  if (!enrollment) throw new AppError(403, 'Enroll in this course to save lesson progress.');

  const course = await Course.findById(courseId).select('modules').lean();
  if (!course) throw new AppError(404, 'Course not found.');
  const lessonExists = course.modules?.some((m) => m.lessons?.some((l) => String(l._id) === req.params.lessonId));
  if (!lessonExists) throw new AppError(404, 'Lesson does not belong to this course.');

  const existing = await LessonProgress.findOne({ user: req.user._id, lesson: req.params.lessonId });
  if (existing && clientVersion && existing.version > clientVersion) {
    return res.json({ success: true, progress: existing, staleIgnored: true });
  }

  const safeDur = Math.max(0, Number(durationSec) || 0);
  const safePos = safeDur > 0 ? Math.min(Math.max(0, Number(positionSec) || 0), safeDur) : Math.max(0, Number(positionSec) || 0);
  const updated = await LessonProgress.findOneAndUpdate(
    { user: req.user._id, lesson: req.params.lessonId },
    {
      course: courseId,
      positionSec: safePos,
      durationSec: safeDur,
      lastWatchedAt: new Date(),
      $inc: { version: 1 },
    },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
  );

  enrollment.lastLessonId = req.params.lessonId;
  enrollment.lastAccessedAt = new Date();
  await enrollment.save();

  if (deltaSec >= 10) {
    const safeDelta = Math.min(120, Number(deltaSec));
    await Activity.updateOne(
      { user: req.user._id, day: dayKey() },
      { $inc: { seconds: safeDelta } },
      { upsert: true }
    );
    await recordLearningActivity({
      userId: req.user._id,
      activityType: 'video_watch',
      sourceId: req.params.lessonId,
      idempotencyKey: `${req.user._id}:watch:${req.params.lessonId}:${Math.floor(Date.now() / 60000)}`,
      durationSeconds: safeDelta,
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
