import crypto from 'crypto';
import { Router } from 'express';
import mongoose from 'mongoose';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Review from '../models/Review.js';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';
import Notification from '../models/Notification.js';
import DriveAsset from '../models/DriveAsset.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { reviewSchema } from '../utils/validators.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { syncDriveFolders, syncDriveFoldersIfStale } from '../services/driveSyncService.js';

const router = Router();
const escapeRx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const CARD_FIELDS = 'title slug tagline category language spokenLanguage creatorChannel youtubeViews bestseller level price originalPrice thumbnail lessonCount totalDurationSec ratingAvg ratingCount enrollmentCount instructor';

const PATH_DEFS = [
  { id: 'systems-core', title: 'Systems & Language Core', subtitle: 'Master C, C++, Rust, and Go from top YouTube educators.', languages: ['C', 'C++', 'Rust', 'Go'] },
  { id: 'backend-architect', title: 'Backend & Data Engineering', subtitle: 'Java, Python, Node.js APIs, and relational SQL mastery.', languages: ['Java', 'Python', 'SQL', 'Node.js'] },
  { id: 'web-craft', title: 'Modern Web & TypeScript', subtitle: 'HTML/CSS, JavaScript, TypeScript, and React architecture.', languages: ['HTML & CSS', 'JavaScript', 'TypeScript', 'React'] },
];

router.get('/', optionalAuth, asyncHandler(async (req, res) => {
  syncDriveFoldersIfStale(10 * 60 * 1000).catch(() => {});
  if (!req.user) res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
  const { q, category, language, spokenLanguage, level, price, minRating, maxHours, sort = 'popular' } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(24, Math.max(1, parseInt(req.query.limit, 10) || 15));
  const filter = { status: 'published' };
  if (q) filter.$or = ['title', 'tagline', 'category', 'language', 'spokenLanguage', 'creatorChannel'].map((f) => ({ [f]: new RegExp(escapeRx(String(q).slice(0, 60)), 'i') }));
  if (category) filter.category = String(category);
  if (language) filter.language = String(language);
  if (spokenLanguage) filter.spokenLanguage = String(spokenLanguage);
  if (level) filter.level = String(level);
  if (price === 'free') filter.price = 0;
  if (price === 'paid') filter.price = { $gt: 0 };
  if (minRating) filter.ratingAvg = { $gte: Number(minRating) || 0 };
  if (maxHours) filter.totalDurationSec = { $lte: (Number(maxHours) || 0) * 3600 };
  const sorts = {
    popular: { enrollmentCount: -1, createdAt: -1 }, newest: { createdAt: -1 },
    rating: { ratingAvg: -1, ratingCount: -1 }, priceAsc: { price: 1 }, priceDesc: { price: -1 },
  };
  const [items, total] = await Promise.all([
    Course.find(filter).select(CARD_FIELDS).populate('instructor', 'name headline')
      .sort(sorts[sort] || sorts.popular).skip((page - 1) * limit).limit(limit).lean(),
    Course.countDocuments(filter),
  ]);
  let enrolledIds = new Set();
  if (req.user) {
    const en = await Enrollment.find({ user: req.user._id, course: { $in: items.map((c) => c._id) } }).select('course').lean();
    enrolledIds = new Set(en.map((e) => String(e.course)));
  }
  res.json({ success: true, items: items.map((c) => ({ ...c, enrolled: enrolledIds.has(String(c._id)) })),
    page, pages: Math.ceil(total / limit), total });
}));

router.get('/categories', asyncHandler(async (_req, res) => {
  const [cats, langs] = await Promise.all([
    Course.aggregate([{ $match: { status: 'published' } }, { $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1, _id: 1 } }]),
    Course.aggregate([{ $match: { status: 'published' } }, { $group: { _id: '$language', count: { $sum: 1 } } }, { $sort: { count: -1, _id: 1 } }]),
  ]);
  res.json({
    success: true,
    items: cats.map((r) => ({ name: r._id, count: r.count })),
    languages: langs.filter((r) => r._id).map((r) => ({ name: r._id, count: r.count })),
  });
}));

router.get('/paths', optionalAuth, asyncHandler(async (req, res) => {
  const all = await Course.find({ status: 'published' }).select(CARD_FIELDS).populate('instructor', 'name').lean();
  const levelOrder = { beginner: 0, intermediate: 1, advanced: 2 };
  let progressMap = {};
  if (req.user) {
    const en = await Enrollment.find({ user: req.user._id }).select('course progressPercent').lean();
    progressMap = Object.fromEntries(en.map((e) => [String(e.course), e.progressPercent]));
  }
  const paths = PATH_DEFS.map((def) => {
    const steps = all
      .filter((c) => def.languages.includes(c.language))
      .sort((a, b) => levelOrder[a.level] - levelOrder[b.level])
      .map((c) => ({ ...c, enrolled: progressMap[String(c._id)] !== undefined, progressPercent: progressMap[String(c._id)] || 0 }));
    const avgProgress = steps.length ? Math.round(steps.reduce((s, c) => s + c.progressPercent, 0) / steps.length) : 0;
    return { ...def, steps, avgProgress };
  });
  res.json({ success: true, paths });
}));

router.post('/sync-drive', requireAuth, asyncHandler(async (_req, res) => {
  const result = await syncDriveFolders();
  res.json({ success: true, ...result });
}));

router.get('/drive-asset/:fileId', asyncHandler(async (req, res) => {
  const asset = await DriveAsset.findOne({ fileId: req.params.fileId }).lean();
  if (!asset) throw new AppError(404, 'Cached Drive file not found.');
  const disp = req.query.download === '1' ? 'attachment' : 'inline';
  const safeName = String(asset.name || 'file').replace(/["\r\n]/g, '_');
  res.setHeader('Content-Type', asset.mimeType || 'application/octet-stream');
  res.setHeader('Content-Disposition', `${disp}; filename="${safeName}"`);
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.send(asset.data || Buffer.from(asset.textContent || '', 'utf8'));
}));

router.get('/:slug', optionalAuth, asyncHandler(async (req, res) => {
  const course = await Course.findOne({ slug: req.params.slug })
    .select('-quiz.questions -modules.lessons.transcript -modules.lessons.lessonQuiz')
    .populate('instructor', 'name headline bio')
    .lean();
  const isOwner = req.user && course && String(course.instructor._id) === String(req.user._id);
  if (!course || (course.status !== 'published' && !isOwner && req.user?.role !== 'admin')) throw new AppError(404, 'Course not found.');
  const enrollment = req.user ? await Enrollment.findOne({ user: req.user._id, course: course._id }).lean() : null;
  const hasAccess = !!enrollment || isOwner;
  course.modules = course.modules.map((m) => ({
    ...m, lessons: m.lessons.map((l) => (hasAccess || l.isFreePreview ? l : { ...l, source: undefined })),
  }));
  if (course.quiz?.questions) {
    course.quiz = {
      title: course.quiz.title,
      passingPercent: course.quiz.passingPercent,
      durationMin: course.quiz.durationMin || 30,
      questionCount: course.quiz.questions.length,
    };
  }
  const [dist, reviews, related, instructorStats] = await Promise.all([
    Review.aggregate([{ $match: { course: course._id } }, { $group: { _id: '$rating', n: { $sum: 1 } } }]),
    Review.find({ course: course._id }).sort({ createdAt: -1 }).limit(10).populate('user', 'name').lean(),
    Course.find({ status: 'published', category: course.category, _id: { $ne: course._id } })
      .select(CARD_FIELDS).populate('instructor', 'name').limit(3).lean(),
    Course.aggregate([{ $match: { instructor: course.instructor._id, status: 'published' } },
      { $group: { _id: null, courses: { $sum: 1 }, learners: { $sum: '$enrollmentCount' } } }]),
  ]);
  const distribution = [5, 4, 3, 2, 1].map((s) => ({ stars: s, count: dist.find((d) => d._id === s)?.n || 0 }));
  if (req.user) {
    await User.updateOne({ _id: req.user._id }, { $pull: { recentlyViewed: course._id } });
    await User.updateOne({ _id: req.user._id }, { $push: { recentlyViewed: { $each: [course._id], $position: 0, $slice: 12 } } });
  }
  res.json({ success: true, course, enrolled: !!enrollment, progressPercent: enrollment?.progressPercent || 0,
    wishlisted: !!req.user?.wishlist?.some((id) => String(id) === String(course._id)),
    distribution, reviews, related, instructorStats: instructorStats[0] || { courses: 1, learners: 0 } });
}));

async function completeEnrollment(userId, course, status, paymentMethod) {
  const existing = await Enrollment.exists({ user: userId, course: course._id });
  if (existing) return;

  let created = false;
  try {
    await Enrollment.create({ user: userId, course: course._id });
    created = true;
  } catch (e) {
    if (e.code !== 11000) throw e;
    const nowExists = await Enrollment.exists({ user: userId, course: course._id });
    if (!nowExists) {
      await Enrollment.syncIndexes();
      await Enrollment.create({ user: userId, course: course._id });
      created = true;
    }
  }
  if (created) {
    await Course.updateOne({ _id: course._id }, { $inc: { enrollmentCount: 1 } });
    const receiptNo = `RCP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    await Promise.all([
      Transaction.create({
        user: userId, course: course._id, receiptNo, courseTitle: course.title,
        amount: course.price, status, paymentMethod,
      }),
      Notification.create({
        user: userId, type: 'enrollment',
        title: `Enrolled in ${course.title}`,
        body: status === 'paid' ? `Payment of ₹${course.price} confirmed (${receiptNo}).` : 'Free enrollment active. Complete lessons, proctored quiz, and project for your certificate.',
      }),
    ]);
  }
}

router.post('/:idOrSlug/enroll', requireAuth, asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const isId = mongoose.isValidObjectId(idOrSlug);
  const course = await Course.findOne(
    isId ? { _id: idOrSlug, status: 'published' } : { slug: idOrSlug, status: 'published' }
  ).select('_id price title').lean();
  if (!course) throw new AppError(404, 'Course not found.');
  if (course.price > 0) {
    throw new AppError(402, 'Paid course enrollment requires verified payment gateway integration. All free courses remain available.');
  }
  await completeEnrollment(req.user._id, course, 'free', 'Free Enrollment');
  res.status(201).json({ success: true, courseId: course._id, slug: course.slug });
}));

router.post('/checkout-cart', requireAuth, asyncHandler(async (req, res) => {
  const ids = Array.isArray(req.body?.courseIds) ? req.body.courseIds.filter((id) => mongoose.isValidObjectId(id)) : [];
  if (!ids.length) throw new AppError(400, 'Your cart is empty.');
  const courses = await Course.find({ _id: { $in: ids }, status: 'published' });
  const paidCourses = courses.filter((c) => (c.price || 0) > 0);
  if (paidCourses.length > 0) {
    throw new AppError(402, 'Paid checkout is disabled until payment verification is configured. Remove paid courses or enroll in free courses.');
  }
  for (const c of courses) {
    await completeEnrollment(req.user._id, c, 'free', 'Free Enrollment');
  }
  res.status(201).json({ success: true, enrolledCount: courses.length });
}));

router.post('/:id/checkout', requireAuth, asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError(400, 'Invalid course.');
  const course = await Course.findOne({ _id: req.params.id, status: 'published' });
  if (!course) throw new AppError(404, 'Course not found.');
  if (course.price > 0) {
    throw new AppError(402, 'Paid checkout requires live payment verification.');
  }
  await completeEnrollment(req.user._id, course, 'free', 'Free Enrollment');
  res.status(201).json({ success: true });
}));

router.post('/:id/reviews', requireAuth, validate(reviewSchema), asyncHandler(async (req, res) => {
  const enrolled = await Enrollment.exists({ user: req.user._id, course: req.params.id });
  if (!enrolled) throw new AppError(403, 'Enroll in the course before reviewing it.');
  await Review.findOneAndUpdate({ user: req.user._id, course: req.params.id }, req.body, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true });
  const [agg] = await Review.aggregate([{ $match: { course: new mongoose.Types.ObjectId(req.params.id) } },
    { $group: { _id: null, avg: { $avg: '$rating' }, n: { $sum: 1 } } }]);
  await Course.updateOne({ _id: req.params.id }, { ratingAvg: Math.round(agg.avg * 10) / 10, ratingCount: agg.n });
  res.status(201).json({ success: true });
}));
export default router;
