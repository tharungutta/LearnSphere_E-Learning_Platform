import { Router } from 'express';
import mongoose from 'mongoose';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import LessonProgress from '../models/LessonProgress.js';
import Activity from '../models/Activity.js';
import Note from '../models/Note.js';
import QuizAttempt from '../models/QuizAttempt.js';
import ProjectSubmission from '../models/ProjectSubmission.js';
import Certificate from '../models/Certificate.js';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { progressSchema, noteSchema, quizSubmitSchema, projectSubmitSchema } from '../utils/validators.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { shouldAutoComplete, courseProgressPercent, clampDelta, dayKey } from '../utils/progress.js';
import { unlockAchievement, issueCertificateIfEligible } from '../utils/gamification.js';
import { recordLearningActivity } from '../services/activityService.js';

const router = Router();
router.use(requireAuth);

async function getEnrollment(userId, courseId) {
  const e = await Enrollment.findOne({ user: userId, course: courseId });
  if (!e) throw new AppError(403, 'Enroll in this course to access its lessons.');
  return e;
}

router.get('/:slug', asyncHandler(async (req, res) => {
  const course = await Course.findOne({ slug: req.params.slug, status: 'published' }).populate('instructor', 'name').lean();
  if (!course) throw new AppError(404, 'Course not found.');
  const enrollment = await getEnrollment(req.user._id, course._id);
  const [progress, quizAttempts, projectSubmission, certificate] = await Promise.all([
    LessonProgress.find({ user: req.user._id, course: course._id }).lean(),
    QuizAttempt.find({ user: req.user._id, course: course._id }).sort({ createdAt: -1 }).limit(5).lean(),
    ProjectSubmission.findOne({ user: req.user._id, course: course._id }).lean(),
    Certificate.findOne({ user: req.user._id, course: course._id }).lean(),
  ]);
  const map = Object.fromEntries(progress.map((p) => [String(p.lesson), { positionSec: p.positionSec, durationSec: p.durationSec, completed: p.completed }]));
  const safeQuiz = course.quiz?.questions?.length ? {
    title: course.quiz.title,
    passingPercent: course.quiz.passingPercent,
    durationMin: course.quiz.durationMin || 30,
    questions: course.quiz.questions.map((q) => ({ prompt: q.prompt, options: q.options })),
  } : null;
  res.json({
    success: true,
    course: { ...course, quiz: safeQuiz },
    progress: map,
    lastLessonId: enrollment.lastLessonId,
    progressPercent: enrollment.progressPercent,
    quizAttempts,
    projectSubmission,
    certificate,
  });
}));

router.put('/:courseId/lessons/:lessonId/progress', validate(progressSchema), asyncHandler(async (req, res) => {
  const { courseId, lessonId } = req.params;
  if (![courseId, lessonId].every((i) => mongoose.isValidObjectId(i))) throw new AppError(400, 'Invalid identifier.');
  const enrollment = await getEnrollment(req.user._id, courseId);
  const course = await Course.findById(courseId);
  const lessons = course.modules.flatMap((m) => m.lessons);
  const lesson = lessons.find((l) => String(l._id) === lessonId);
  if (!lesson) throw new AppError(404, 'Lesson not found in this course.');
  if (!lesson.durationSec && req.body.durationSec > 0) { lesson.durationSec = Math.round(req.body.durationSec); await course.save(); }

  const { positionSec, deltaSec } = req.body;
  const durationSec = req.body.durationSec || lesson.durationSec || 0;
  const existing = await LessonProgress.findOne({ user: req.user._id, lesson: lessonId });
  const completed = !!(existing?.completed || req.body.completed || shouldAutoComplete(positionSec, durationSec));
  const newlyCompleted = completed && !existing?.completed;

  await LessonProgress.findOneAndUpdate({ user: req.user._id, lesson: lessonId },
    { course: courseId, positionSec, durationSec, completed }, { upsert: true, setDefaultsOnInsert: true });

  const seconds = clampDelta(deltaSec);
  if (seconds > 0) await Activity.updateOne({ user: req.user._id, day: dayKey() }, { $inc: { seconds } }, { upsert: true });

  enrollment.lastLessonId = lessonId;
  enrollment.lastAccessedAt = new Date();
  if (completed && !enrollment.completedLessons.some((id) => String(id) === lessonId)) enrollment.completedLessons.push(lessonId);
  enrollment.progressPercent = courseProgressPercent(enrollment.completedLessons, lessons.length);
  await enrollment.save();

  if (newlyCompleted) {
    await User.updateOne({ _id: req.user._id }, { $inc: { xp: 15 } });
    await unlockAchievement(req.user._id, 'first-lesson');
    await recordLearningActivity({
      userId: req.user._id,
      activityType: 'lesson_complete',
      sourceId: lessonId,
      idempotencyKey: `${req.user._id}:lesson:${lessonId}`,
      durationSeconds: Math.max(60, durationSec),
    });
  }
  if (enrollment.progressPercent === 100) await unlockAchievement(req.user._id, 'course-complete');
  const certificate = await issueCertificateIfEligible({ user: req.user, course, progressPercent: enrollment.progressPercent });

  res.json({ success: true, completed, progressPercent: enrollment.progressPercent, certificate });
}));

router.post('/:courseId/quiz', validate(quizSubmitSchema), asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  if (!mongoose.isValidObjectId(courseId)) throw new AppError(400, 'Invalid course.');
  const enrollment = await getEnrollment(req.user._id, courseId);
  const course = await Course.findById(courseId);
  const questions = course?.quiz?.questions || [];
  if (!questions.length) throw new AppError(404, 'This course does not have a quiz.');

  let score = 0;
  const feedback = questions.map((q, i) => {
    const picked = req.body.answers[i] ?? -1;
    const correct = picked === q.correctIndex;
    if (correct) score += 1;
    return { picked, correctIndex: q.correctIndex, correct, explanation: q.explanation };
  });
  const total = questions.length;
  const percent = Math.round((score / total) * 100);
  const passed = percent >= (course.quiz.passingPercent || 70);

  const attempt = await QuizAttempt.create({
    user: req.user._id, course: course._id, score, total, percent, passed,
    proctored: true, tabWarnings: req.body.tabWarnings || 0,
    cameraActive: !!req.body.cameraActive, micActive: !!req.body.micActive,
    answers: req.body.answers,
  });
  await User.updateOne({ _id: req.user._id }, { $inc: { xp: passed ? 60 : 15 } });
  await recordLearningActivity({
    userId: req.user._id,
    activityType: 'quiz_attempt',
    sourceId: String(course._id),
    idempotencyKey: `${req.user._id}:quiz:${attempt._id}`,
    durationSeconds: 300,
  });
  if (passed) await unlockAchievement(req.user._id, 'quiz-ace');
  const certificate = await issueCertificateIfEligible({ user: req.user, course, progressPercent: enrollment.progressPercent });

  res.status(201).json({ success: true, attempt, feedback, certificate });
}));

router.post('/:courseId/project', validate(projectSubmitSchema), asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  if (!mongoose.isValidObjectId(courseId)) throw new AppError(400, 'Invalid course.');
  const enrollment = await getEnrollment(req.user._id, courseId);
  const course = await Course.findById(courseId);
  if (!course) throw new AppError(404, 'Course not found.');

  const existingProject = await ProjectSubmission.findOne({ user: req.user._id, course: course._id }).lean();
  const submission = await ProjectSubmission.findOneAndUpdate(
    { user: req.user._id, course: course._id },
    {
      repoUrl: req.body.repoUrl,
      liveUrl: req.body.liveUrl || '',
      summary: req.body.summary,
      status: existingProject?.status === 'approved' ? 'approved' : 'pending',
      feedback: existingProject?.status === 'approved'
        ? existingProject.feedback
        : `Submitted for instructor review (${course.project?.title || 'Project'}).`,
    },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
  );

  if (!existingProject) {
    await User.updateOne({ _id: req.user._id }, { $inc: { xp: 75 } });
    await unlockAchievement(req.user._id, 'project-builder');
    await recordLearningActivity({
      userId: req.user._id,
      activityType: 'project_submit',
      sourceId: String(course._id),
      idempotencyKey: `${req.user._id}:project:${course._id}`,
      durationSeconds: 300,
    });
  }
  const certificate = await issueCertificateIfEligible({ user: req.user, course, progressPercent: enrollment.progressPercent });

  res.status(201).json({ success: true, submission, certificate });
}));

router.get('/:courseId/lessons/:lessonId/notes', asyncHandler(async (req, res) => {
  await getEnrollment(req.user._id, req.params.courseId);
  const items = await Note.find({ user: req.user._id, lesson: req.params.lessonId }).sort({ timestampSec: 1 }).lean();
  res.json({ success: true, items });
}));
router.post('/:courseId/lessons/:lessonId/notes', validate(noteSchema), asyncHandler(async (req, res) => {
  await getEnrollment(req.user._id, req.params.courseId);
  const note = await Note.create({ ...req.body, user: req.user._id, course: req.params.courseId, lesson: req.params.lessonId });
  await User.updateOne({ _id: req.user._id }, { $inc: { xp: 5 } });
  await unlockAchievement(req.user._id, 'first-note');
  res.status(201).json({ success: true, note });
}));
router.delete('/notes/:id', asyncHandler(async (req, res) => {
  const r = await Note.deleteOne({ _id: req.params.id, user: req.user._id });
  if (!r.deletedCount) throw new AppError(404, 'Note not found.');
  res.json({ success: true });
}));
export default router;
