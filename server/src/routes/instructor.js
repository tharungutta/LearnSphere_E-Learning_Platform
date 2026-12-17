import { Router } from 'express';
import mongoose from 'mongoose';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Transaction from '../models/Transaction.js';
import LiveSession from '../models/LiveSession.js';
import ProjectSubmission from '../models/ProjectSubmission.js';
import Notification from '../models/Notification.js';
import Discussion from '../models/Discussion.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { syncDriveFolders } from '../services/driveSyncService.js';
import { AppError, asyncHandler } from '../utils/AppError.js';

const router = Router();
router.use(requireAuth, requireRole('instructor', 'admin'));

function slugify(str) {
  return String(str || 'course')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') + '-' + Math.floor(1000 + Math.random() * 9000);
}

router.get('/overview', asyncHandler(async (req, res) => {
  const courses = await Course.find({ instructor: req.user._id })
    .select('-quiz.questions -modules.lessons.transcript -modules.lessons.lessonQuiz')
    .sort('-createdAt')
    .lean();
  const courseIds = courses.map((c) => c._id);

  const [enrollments, transactions, liveSessions, submissions, discussions] = await Promise.all([
    Enrollment.find({ course: { $in: courseIds } })
      .populate('user', 'name email avatar headline')
      .populate('course', 'title slug price')
      .sort('-createdAt')
      .limit(50)
      .lean(),
    Transaction.find({ status: { $in: ['paid', 'completed'] }, amount: { $gt: 0 }, course: { $in: courseIds } }).lean(),
    LiveSession.find({ instructor: req.user._id }).sort('scheduledAt').lean(),
    ProjectSubmission.find({ course: { $in: courseIds } })
      .populate('user', 'name email')
      .populate('course', 'title slug')
      .sort('-createdAt')
      .limit(30)
      .lean(),
    Discussion.find({ course: { $in: courseIds } })
      .populate('author', 'name')
      .populate('course', 'title slug')
      .sort('-createdAt')
      .limit(30)
      .lean(),
  ]);

  const totalStudents = courses.reduce((sum, c) => sum + (c.enrollmentCount || 0), 0);
  const totalRevenue = transactions.reduce((sum, t) => sum + (t.amount || 0), 0);
  const avgCompletion = enrollments.length
    ? Math.round(enrollments.reduce((sum, e) => sum + (e.progressPercent || 0), 0) / enrollments.length)
    : 0;

  res.json({
    success: true,
    instructorStatus: req.user.status,
    stats: {
      courseCount: courses.length,
      publishedCount: courses.filter((c) => c.status === 'published').length,
      pendingCount: courses.filter((c) => c.status === 'pending').length,
      totalStudents,
      avgCompletion,
      totalRevenue,
    },
    courses,
    enrollments,
    liveSessions,
    submissions,
    discussions,
  });
}));

router.post('/upload', upload.single('file'), asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError(400, 'No file uploaded.');
  res.status(201).json({
    success: true,
    file: {
      url: `/uploads/${req.file.filename}`,
      originalName: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
    },
  });
}));

router.post('/sync-drive', asyncHandler(async (_req, res) => {
  const result = await syncDriveFolders();
  res.json({ success: true, ...result });
}));

router.post('/courses', asyncHandler(async (req, res) => {
  if (req.user.status !== 'active' && req.user.role !== 'admin') {
    throw new AppError(403, 'Your instructor account is pending admin verification before creating courses.');
  }
  const {
    title, tagline = '', description, category = 'Engineering',
    language = 'JavaScript', spokenLanguage = 'English', level = 'beginner',
    price = 0, originalPrice = 0, thumbnail = '', outcomes = [],
    modules = [], quiz = null, project = null, submitForReview = false,
  } = req.body;

  if (!title?.trim() || !description?.trim()) {
    throw new AppError(400, 'Course title and description are required.');
  }

  const lessonCount = Array.isArray(modules)
    ? modules.reduce((sum, m) => sum + (Array.isArray(m.lessons) ? m.lessons.length : 0), 0)
    : 0;
  if (submitForReview && lessonCount === 0) {
    throw new AppError(400, 'Add at least 1 module and lesson before submitting for admin review.');
  }

  const initialStatus = req.user.role === 'admin' && req.body.status === 'published'
    ? 'published'
    : submitForReview ? 'pending' : 'draft';

  const course = await Course.create({
    title: title.trim(),
    slug: slugify(title),
    tagline: tagline.trim(),
    description: description.trim(),
    category,
    language,
    spokenLanguage,
    creatorChannel: req.user.name,
    level,
    price: Number(price) || 0,
    originalPrice: Number(originalPrice) || Number(price) || 0,
    thumbnail,
    outcomes,
    modules,
    quiz: quiz || undefined,
    project: project || undefined,
    instructor: req.user._id,
    status: initialStatus,
  });

  res.status(201).json({ success: true, course });
}));

router.put('/courses/:id', asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError(400, 'Invalid course ID.');
  const query = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, instructor: req.user._id };
  const course = await Course.findOne(query);
  if (!course) throw new AppError(404, 'Course not found.');

  const allowed = ['title', 'tagline', 'description', 'category', 'language', 'spokenLanguage', 'level', 'price', 'originalPrice', 'thumbnail', 'outcomes', 'resources', 'modules', 'quiz', 'project'];
  for (const key of allowed) {
    if (req.body[key] !== undefined) course[key] = req.body[key];
  }

  if (req.body.status !== undefined) {
    const requested = req.body.status;
    if (req.user.role === 'admin') {
      if (['draft', 'pending', 'published', 'rejected', 'archived'].includes(requested)) course.status = requested;
    } else {
      // Instructors follow Draft -> Pending Review -> Published (Admin approved) or Archived
      if (!['draft', 'pending', 'archived'].includes(requested)) {
        throw new AppError(403, 'Instructors must submit courses for Admin review before publishing.');
      }
      const totalLessons = course.modules?.reduce((sum, m) => sum + (m.lessons?.length || 0), 0) || 0;
      if (requested === 'pending' && totalLessons === 0) {
        throw new AppError(400, 'Add at least 1 lesson before submitting for review.');
      }
      course.status = requested;
      if (requested === 'pending') course.rejectionReason = '';
    }
  }

  await course.save();
  res.json({ success: true, course });
}));

router.delete('/courses/:id', asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError(400, 'Invalid course ID.');
  const course = await Course.findOne({ _id: req.params.id, instructor: req.user._id });
  if (!course) throw new AppError(404, 'Course not found.');
  // Archive instead of destructive deletion to preserve existing student progress & certificates
  course.status = 'archived';
  await course.save();
  res.json({ success: true, archived: true, course });
}));

router.patch('/submissions/:id', asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError(400, 'Invalid submission ID.');
  const { status, feedback = '' } = req.body;
  if (!['approved', 'needs_revision', 'pending'].includes(status)) {
    throw new AppError(400, 'Invalid submission status.');
  }
  const sub = await ProjectSubmission.findById(req.params.id).populate('course');
  if (!sub) throw new AppError(404, 'Submission not found.');
  if (req.user.role !== 'admin' && String(sub.course?.instructor) !== String(req.user._id)) {
    throw new AppError(403, 'You do not own this course.');
  }
  sub.status = status;
  sub.feedback = String(feedback).slice(0, 600);
  await sub.save();

  await Notification.create({
    user: sub.user,
    type: 'project_review',
    title: `Project ${status === 'approved' ? 'Approved' : 'Reviewed'}: ${sub.course?.title || 'Capstone'}`,
    body: sub.feedback || `Instructor marked your project submission as ${status}.`,
  });
  res.json({ success: true, submission: sub });
}));

router.post('/live', asyncHandler(async (req, res) => {
  const { title, topic, spokenLanguage = 'English', scheduledAt, durationMin = 60 } = req.body;
  if (!title?.trim() || !topic?.trim()) throw new AppError(400, 'Session title and topic are required.');
  const session = await LiveSession.create({
    title: title.trim(),
    topic: topic.trim(),
    spokenLanguage,
    scheduledAt: scheduledAt ? new Date(scheduledAt) : new Date(Date.now() + 86400000),
    durationMin: Number(durationMin) || 60,
    roomCode: `LS-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    instructor: req.user._id,
  });
  res.status(201).json({ success: true, session });
}));

export default router;
