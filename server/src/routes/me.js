import crypto from 'crypto';
import { Router } from 'express';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Activity from '../models/Activity.js';
import Note from '../models/Note.js';
import QuizAttempt from '../models/QuizAttempt.js';
import ProjectSubmission from '../models/ProjectSubmission.js';
import Certificate from '../models/Certificate.js';
import Transaction from '../models/Transaction.js';
import Notification from '../models/Notification.js';
import { requireAuth } from '../middleware/auth.js';
import { upload, privateUpload } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { profileSchema } from '../utils/validators.js';
import { asyncHandler, AppError } from '../utils/AppError.js';
import { computeStreak, dayKey } from '../utils/progress.js';
import { ACHIEVEMENT_CATALOG } from '../utils/gamification.js';
import { recordLearningActivity } from '../services/activityService.js';

const router = Router();
router.use(requireAuth);
const CARD = 'title slug tagline category language spokenLanguage creatorChannel youtubeViews bestseller level price originalPrice thumbnail lessonCount totalDurationSec ratingAvg ratingCount instructor';

router.get('/dashboard', asyncHandler(async (req, res) => {
  const uid = req.user._id;
  const since = new Date(); since.setUTCDate(since.getUTCDate() - 6);
  const sinceKey = since.toISOString().slice(0, 10);

  const [enrollments, activity, allDays, rawNotes, recentQuizzes, projects, certificates, transactions, notifications, enrolledUsers, activeUsers] = await Promise.all([
    Enrollment.find({ user: uid }).sort({ lastAccessedAt: -1 })
      .populate({ path: 'course', select: CARD + ' project modules.title modules.lessons._id modules.lessons.title', populate: { path: 'instructor', select: 'name' } }).lean(),
    Activity.find({ user: uid, day: { $gte: sinceKey } }).lean(),
    Activity.find({ user: uid, seconds: { $gt: 0 } }).select('day').lean(),
    Note.find({ user: uid }).sort({ createdAt: -1 }).limit(30).populate('course', 'title slug modules.lessons._id modules.lessons.title').lean(),
    QuizAttempt.find({ user: uid }).sort({ createdAt: -1 }).limit(15).populate('course', 'title slug').lean(),
    ProjectSubmission.find({ user: uid }).lean(),
    Certificate.find({ user: uid }).sort({ issuedAt: -1 }).lean(),
    Transaction.find({ user: uid }).sort({ createdAt: -1 }).lean(),
    Notification.find({ user: uid }).sort({ createdAt: -1 }).limit(25).lean(),
    Enrollment.distinct('user'),
    Activity.distinct('user', { seconds: { $gt: 0 } }),
  ]);

  const activeLearnerIds = Array.from(new Set([...enrolledUsers, ...activeUsers].map((id) => String(id))))
    .filter((id) => mongoose.isValidObjectId(id))
    .map((id) => new mongoose.Types.ObjectId(id));

  const leaderboardRows = await User.find({
    showOnLeaderboard: true,
    status: 'active',
    role: 'student',
    email: { $not: /@learnsphere\.demo$/i },
    $or: [{ xp: { $gt: 0 } }, { _id: { $in: activeLearnerIds } }],
  })
    .select('name headline xp')
    .sort({ xp: -1, updatedAt: -1 })
    .limit(15)
    .lean();

  const lbIds = leaderboardRows.map((u) => u._id);
  const lbActivities = lbIds.length
    ? await Activity.find({ user: { $in: lbIds }, seconds: { $gt: 0 } }).select('user day').lean()
    : [];
  const lbDaysByUser = new Map();
  for (const a of lbActivities) {
    const k = String(a.user);
    if (!lbDaysByUser.has(k)) lbDaysByUser.set(k, []);
    lbDaysByUser.get(k).push(a.day);
  }

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(since); d.setUTCDate(since.getUTCDate() + i);
    const day = d.toISOString().slice(0, 10);
    return {
      day,
      label: d.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }),
      minutes: Math.round(((activity.find((a) => a.day === day)?.seconds || 0) / 60) * 10) / 10,
    };
  });

  const projectSet = new Map(projects.map((p) => [String(p.course), p]));
  const quizPassSet = new Set(recentQuizzes.filter((q) => q.passed).map((q) => String(q.course?._id || q.course)));

  const courses = enrollments.filter((e) => e.course).map((e) => {
    const lessons = e.course.modules.flatMap((m) => m.lessons);
    const next = lessons.find((l) => !e.completedLessons.some((id) => String(id) === String(l._id))) || lessons[0];
    const { modules, ...course } = e.course;
    const cid = String(e.course._id);
    return {
      course,
      progressPercent: e.progressPercent,
      completedCount: e.completedLessons.length,
      totalLessons: lessons.length,
      quizPassed: quizPassSet.has(cid),
      projectSubmitted: projectSet.get(cid) || null,
      nextLesson: next ? { id: next._id, title: next.title } : null,
      lastAccessedAt: e.lastAccessedAt,
    };
  });

  const notes = rawNotes.map((n) => {
    const lessonObj = n.course?.modules?.flatMap((m) => m.lessons).find((l) => String(l._id) === String(n.lesson));
    return {
      _id: n._id,
      text: n.text,
      timestampSec: n.timestampSec,
      createdAt: n.createdAt,
      lessonId: n.lesson,
      lessonTitle: lessonObj?.title || 'Video Lesson',
      courseTitle: n.course?.title || 'Course',
      courseSlug: n.course?.slug || '',
    };
  });

  const wish = await User.findById(uid).populate({ path: 'wishlist', select: CARD, populate: { path: 'instructor', select: 'name' } }).lean();
  const enrolledIds = enrollments.map((e) => e.course?._id).filter(Boolean);
  const interests = req.user.interests || [];
  const recommended = await Course.find({
    status: 'published', _id: { $nin: enrolledIds },
    ...(interests.length ? { category: { $in: interests } } : {}),
  }).select(CARD).populate('instructor', 'name').sort({ enrollmentCount: -1, ratingAvg: -1 }).limit(4).lean();

  const overallProgressPercent = courses.length
    ? Math.round(courses.reduce((s, c) => s + c.progressPercent, 0) / courses.length) : 0;
  const totalMinutesWeek = Math.round(week.reduce((s, d) => s + d.minutes, 0) * 10) / 10;
  const quizAverage = recentQuizzes.length
    ? Math.round(recentQuizzes.reduce((s, q) => s + q.percent, 0) / recentQuizzes.length) : null;
  const streak = computeStreak(allDays.map((d) => d.day));
  const unlockedKeys = new Set((req.user.achievements || []).map((a) => a.key));
  const achievements = ACHIEVEMENT_CATALOG.map((def) => {
    const found = (req.user.achievements || []).find((a) => a.key === def.key);
    return { ...def, unlocked: unlockedKeys.has(def.key), unlockedAt: found?.unlockedAt || null };
  });

  const leaderboard = leaderboardRows.map((u, idx) => ({
    rank: idx + 1,
    id: u._id,
    name: u.name,
    headline: u.headline,
    xp: u.xp || 0,
    streakDays: computeStreak(lbDaysByUser.get(String(u._id)) || []),
    isMe: String(u._id) === String(uid),
  }));

  res.json({
    success: true,
    courses,
    week,
    streak,
    totalMinutesWeek,
    weeklyStudyGoalMin: req.user.weeklyStudyGoalMin || 360,
    overallProgressPercent,
    completedCourses: courses.filter((c) => c.progressPercent === 100).length,
    projectsCompleted: projects.length,
    xp: req.user.xp || 0,
    quizAverage,
    gradedAttemptsCount: recentQuizzes.length,
    recentQuizzes,
    notes,
    achievements,
    leaderboard,
    certificates,
    transactions,
    notifications,
    unreadNotifications: notifications.filter((n) => !n.read).length,
    wishlist: wish?.wishlist || [],
    recommended,
  });
}));

router.post('/avatar', upload.single('avatar'), asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError(400, 'Please select an image file.');
  req.user.avatar = `/uploads/${req.file.filename}`;
  await req.user.save();
  res.json({ success: true, user: req.user.toPublic(), avatar: req.user.avatar });
}));

const resumeUpload = privateUpload('resumes');
router.post('/resume', resumeUpload.single('resume'), asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError(400, 'Please select a PDF resume file.');
  req.user.resumeFile = `/api/files/private/resumes/${req.file.filename}`;
  await req.user.save();
  res.json({ success: true, user: req.user.toPublic(), resumeFile: req.user.resumeFile });
}));

router.put('/profile', validate(profileSchema), asyncHandler(async (req, res) => {
  req.user.name = req.body.name;
  req.user.headline = req.body.headline;
  if (req.body.avatar !== undefined) req.user.avatar = req.body.avatar;
  if (req.body.currentRole !== undefined) req.user.currentRole = req.body.currentRole;
  if (req.body.targetJob !== undefined) req.user.targetJob = req.body.targetJob;
  if (req.body.preferredStack !== undefined) req.user.preferredStack = req.body.preferredStack;
  if (req.body.learningStyle !== undefined) req.user.learningStyle = req.body.learningStyle;
  if (req.body.bio !== undefined) req.user.bio = req.body.bio;
  req.user.weeklyStudyGoalMin = req.body.weeklyStudyGoalMin;
  req.user.showOnLeaderboard = req.body.showOnLeaderboard;
  await req.user.save();
  res.json({ success: true, user: req.user.toPublic() });
}));

const PLAN_PRICES = {
  free: { monthly: 0, yearly: 0, label: 'Starter Free' },
  pro: { monthly: 499, yearly: 3999, label: 'LearnSphere Pro' },
  ultra: { monthly: 999, yearly: 7999, label: 'LearnSphere Ultra' },
};

router.post('/subscription', asyncHandler(async (req, res) => {
  const plan = ['free', 'pro', 'ultra'].includes(req.body?.plan) ? req.body.plan : null;
  if (!plan) throw new AppError(400, 'Select a valid plan.');
  if (plan !== 'free') {
    throw new AppError(402, 'Paid plan checkout is disabled until a live payment gateway is configured. Only the Free tier is active.');
  }

  req.user.plan = 'free';
  req.user.planBilling = 'monthly';
  req.user.planUpdatedAt = new Date();
  await req.user.save();

  await Notification.create({
    user: req.user._id,
    type: 'enrollment',
    title: 'Plan updated: Starter Free',
    body: 'Starter Free plan is active.',
  });
  res.status(200).json({ success: true, user: req.user.toPublic() });
}));

router.post('/study-time', asyncHandler(async (req, res) => {
  const rawSec = Number(req.body?.seconds) || 0;
  const seconds = Math.min(7200, Math.max(5, Math.round(rawSec)));
  const today = dayKey();
  await Activity.updateOne(
    { user: req.user._id, day: today },
    { $inc: { seconds } },
    { upsert: true }
  );
  await recordLearningActivity({
    userId: req.user._id,
    activityType: 'study_timer',
    sourceId: today,
    idempotencyKey: `${req.user._id}:timer:${Date.now()}`,
    durationSeconds: seconds,
  });
  res.json({ success: true, loggedSeconds: seconds });
}));

router.post('/notifications/read-all', asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { $set: { read: true } });
  res.json({ success: true });
}));

router.patch('/notifications/:id/read', asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError(400, 'Invalid notification.');
  await Notification.updateOne({ _id: req.params.id, user: req.user._id }, { $set: { read: true } });
  res.json({ success: true });
}));

router.get('/wishlist', asyncHandler(async (req, res) => {
  const wish = await User.findById(req.user._id).populate({ path: 'wishlist', select: CARD, populate: { path: 'instructor', select: 'name' } }).lean();
  res.json({ success: true, courses: wish?.wishlist || [] });
}));

router.post('/wishlist/:courseId', asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.courseId)) throw new AppError(400, 'Invalid course.');
  if (!await Course.exists({ _id: req.params.courseId, status: 'published' })) throw new AppError(404, 'Course not found.');
  await User.updateOne({ _id: req.user._id }, { $addToSet: { wishlist: req.params.courseId } });
  res.json({ success: true, wishlisted: true });
}));
router.delete('/wishlist/:courseId', asyncHandler(async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $pull: { wishlist: req.params.courseId } });
  res.json({ success: true, wishlisted: false });
}));
export default router;
