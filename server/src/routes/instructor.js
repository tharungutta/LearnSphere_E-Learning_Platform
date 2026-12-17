import { Router } from 'express';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Transaction from '../models/Transaction.js';
import LiveSession from '../models/LiveSession.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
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
  const courses = await Course.find({ instructor: req.user._id }).sort('-createdAt').lean();
  const courseIds = courses.map((c) => c._id);

  const enrollments = await Enrollment.find({ course: { $in: courseIds } })
    .populate('user', 'name email avatar headline')
    .populate('course', 'title slug price')
    .sort('-createdAt')
    .limit(50)
    .lean();

  const totalStudents = courses.reduce((sum, c) => sum + (c.enrollmentCount || 0), 0);
  const transactions = await Transaction.find({ status: 'completed', course: { $in: courseIds } }).lean();
  const totalRevenue = transactions.reduce((sum, t) => sum + (t.amount || 0), 0)
    || courses.reduce((sum, c) => sum + (c.price || 0) * (c.enrollmentCount || 0), 0);

  const liveSessions = await LiveSession.find({ instructor: req.user._id }).sort('scheduledAt').lean();

  res.json({
    success: true,
    instructorStatus: req.user.status,
    stats: {
      courseCount: courses.length,
      publishedCount: courses.filter((c) => c.status === 'published').length,
      totalStudents,
      totalRevenue,
    },
    courses,
    enrollments,
    liveSessions,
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

router.post('/courses', asyncHandler(async (req, res) => {
  if (req.user.status !== 'active' && req.user.role !== 'admin') {
    throw new AppError(403, 'Your instructor account is pending admin verification before publishing courses.');
  }
  const {
    title, tagline = '', description, category = 'Engineering',
    language = 'JavaScript', spokenLanguage = 'English', level = 'beginner',
    price = 0, originalPrice = 0, thumbnail = '', outcomes = [],
    modules = [], quiz = null, project = null,
  } = req.body;

  if (!title?.trim() || !description?.trim()) {
    throw new AppError(400, 'Course title and description are required.');
  }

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
    status: 'published',
  });

  res.status(201).json({ success: true, course });
}));

router.put('/courses/:id', asyncHandler(async (req, res) => {
  const course = await Course.findOne({ _id: req.params.id, instructor: req.user._id });
  if (!course) throw new AppError(404, 'Course not found.');
  const allowed = ['title', 'tagline', 'description', 'category', 'language', 'spokenLanguage', 'level', 'price', 'originalPrice', 'thumbnail', 'outcomes', 'modules', 'quiz', 'project', 'status'];
  for (const key of allowed) {
    if (req.body[key] !== undefined) course[key] = req.body[key];
  }
  await course.save();
  res.json({ success: true, course });
}));

router.delete('/courses/:id', asyncHandler(async (req, res) => {
  const deleted = await Course.findOneAndDelete({ _id: req.params.id, instructor: req.user._id });
  if (!deleted) throw new AppError(404, 'Course not found.');
  res.json({ success: true });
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
    roomCode: `TT-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    instructor: req.user._id,
  });
  res.status(201).json({ success: true, session });
}));

export default router;
