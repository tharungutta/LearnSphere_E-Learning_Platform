import { Router } from 'express';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Activity from '../models/Activity.js';
import Transaction from '../models/Transaction.js';
import Inquiry from '../models/Inquiry.js';
import Notification from '../models/Notification.js';
import AuditLog from '../models/AuditLog.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { getDbStatus } from '../config/db.js';
import { env } from '../config/env.js';
import { isAiConfigured } from '../services/aiService.js';
import { AppError, asyncHandler } from '../utils/AppError.js';

const router = Router();
router.use(requireAuth, requireRole('admin'));

async function logAudit(actor, action, targetType, targetId, summary, metadata = {}) {
  await AuditLog.create({ actor, action, targetType, targetId: String(targetId || ''), summary, metadata });
}

router.get('/overview', asyncHandler(async (_req, res) => {
  const [
    totalUsers, totalInstructors, totalCourses, publishedCourses,
    totalEnrollments, pendingInstructors, pendingCourses, openInquiries,
    paidTxAgg, monthlyRevenueAgg, monthlyEnrollAgg, categoryAgg,
    realStudents, enrollByUserAgg, studyByUserAgg,
  ] = await Promise.all([
    User.countDocuments({ role: 'student', email: { $not: /@learnsphere\.demo$/i } }),
    User.countDocuments({ role: 'instructor', status: 'active' }),
    Course.countDocuments({ status: { $ne: 'archived' } }),
    Course.countDocuments({ status: 'published' }),
    Enrollment.countDocuments(),
    User.countDocuments({ role: 'instructor', status: 'pending' }),
    Course.countDocuments({ status: 'pending' }),
    Inquiry.countDocuments({ status: 'open' }),
    Transaction.aggregate([
      { $match: { status: { $in: ['paid', 'completed'] }, amount: { $gt: 0 } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
    Transaction.aggregate([
      { $match: { status: { $in: ['paid', 'completed'] }, amount: { $gt: 0 } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, total: { $sum: '$amount' } } },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]),
    Enrollment.aggregate([
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]),
    Course.aggregate([
      { $match: { status: { $ne: 'archived' } } },
      { $group: { _id: '$category', value: { $sum: '$enrollmentCount' }, courses: { $sum: 1 } } },
      { $sort: { value: -1 } },
    ]),
    User.find({ role: 'student', email: { $not: /@learnsphere\.demo$/i } })
      .select('name email status xp plan createdAt updatedAt')
      .sort('-updatedAt')
      .limit(50)
      .lean(),
    Enrollment.aggregate([
      { $lookup: { from: 'courses', localField: 'course', foreignField: '_id', as: 'c' } },
      { $unwind: { path: '$c', preserveNullAndEmptyArrays: true } },
      { $group: { _id: '$user', count: { $sum: 1 }, courses: { $push: '$c.title' } } },
    ]),
    Activity.aggregate([
      { $group: { _id: '$user', totalSeconds: { $sum: '$seconds' }, lastDay: { $max: '$day' } } },
    ]),
  ]);

  const enrollMap = new Map(enrollByUserAgg.map((e) => [String(e._id), { count: e.count, courses: (e.courses || []).filter(Boolean) }]));
  const studyMap = new Map(studyByUserAgg.map((s) => [String(s._id), { minutes: Math.round(((s.totalSeconds || 0) / 60) * 10) / 10, lastDay: s.lastDay || null }]));

  const realLearners = realStudents.map((u) => {
    const en = enrollMap.get(String(u._id)) || { count: 0, courses: [] };
    const st = studyMap.get(String(u._id)) || { minutes: 0, lastDay: null };
    return {
      _id: u._id,
      name: u.name,
      email: u.email,
      status: u.status,
      xp: u.xp || 0,
      enrolledCount: en.count,
      courseTitles: en.courses,
      studiedMinutes: st.minutes,
      lastStudyDay: st.lastDay,
      joinedAt: u.createdAt,
      lastActiveAt: u.updatedAt,
    };
  });

  const totalRevenue = paidTxAgg[0]?.total || 0;
  const monthKeys = Array.from(new Set([
    ...monthlyRevenueAgg.map((r) => r._id),
    ...monthlyEnrollAgg.map((e) => e._id),
  ])).sort();

  const revMap = new Map(monthlyRevenueAgg.map((r) => [r._id, r.total]));
  const enMap = new Map(monthlyEnrollAgg.map((e) => [e._id, e.count]));

  res.json({
    success: true,
    stats: {
      totalUsers,
      totalInstructors,
      totalCourses,
      publishedCourses,
      totalEnrollments,
      pendingInstructors,
      pendingCourses,
      openInquiries,
      totalRevenue,
    },
    charts: {
      months: monthKeys,
      revenueSeries: monthKeys.map((m) => revMap.get(m) || 0),
      enrollmentSeries: monthKeys.map((m) => enMap.get(m) || 0),
      categories: categoryAgg.map((c) => ({ name: c._id || 'General', value: c.value || c.courses })),
    },
    realLearners,
  });
}));

router.get('/system-status', asyncHandler(async (_req, res) => {
  const [auditCount, txCount] = await Promise.all([
    AuditLog.countDocuments(),
    Transaction.countDocuments(),
  ]);
  res.json({
    success: true,
    db: getDbStatus(),
    integrations: {
      aiConfigured: isAiConfigured(),
      aiProvider: env.aiProvider,
      aiModel: env.aiModel,
      codeExecEnabled: env.enableCodeExec,
      codeExecProvider: 'wandbox',
      googleOAuthConfigured: Boolean(env.googleClientId),
      paymentGatewayConfigured: false,
    },
    records: { auditCount, txCount },
  });
}));

router.get('/instructors', asyncHandler(async (_req, res) => {
  const instructors = await User.find({ role: 'instructor' })
    .select('name email avatar specialty experienceYears certFile headline bio status rejectionReason createdAt')
    .sort('-createdAt')
    .lean();
  res.json({ success: true, instructors });
}));

router.patch('/instructors/:id', asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError(400, 'Invalid instructor ID.');
  const { status, rejectionReason = '' } = req.body;
  if (!['active', 'rejected', 'suspended', 'pending'].includes(status)) {
    throw new AppError(400, 'Invalid instructor status.');
  }
  const inst = await User.findOne({ _id: req.params.id, role: 'instructor' });
  if (!inst) throw new AppError(404, 'Instructor not found.');
  inst.status = status === 'rejected' ? 'suspended' : status;
  inst.rejectionReason = rejectionReason;
  await inst.save();

  await Notification.create({
    user: inst._id,
    type: 'instructor_review',
    title: status === 'active' ? 'Instructor application approved!' : 'Instructor application update',
    body: status === 'active'
      ? 'You can now author courses and submit them for publishing on LearnSphere.'
      : (rejectionReason || 'Your instructor status was updated by an administrator.'),
  });
  await logAudit(req.user._id, `instructor.${status}`, 'User', inst._id, `Set instructor ${inst.email} to ${status}`, { rejectionReason });

  res.json({ success: true, instructor: inst.toPublic() });
}));

router.get('/users', asyncHandler(async (req, res) => {
  const { q = '', role = 'all', status = 'all', page = '1', limit = '20' } = req.query;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const filter = {};
  if (role !== 'all' && ['student', 'instructor', 'admin'].includes(role)) filter.role = role;
  if (status !== 'all' && ['active', 'suspended', 'pending'].includes(status)) filter.status = status;
  if (q.trim()) {
    const rx = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: rx }, { email: rx }, { headline: rx }];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('name email role status plan xp headline specialty createdAt updatedAt')
      .sort('-createdAt')
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    User.countDocuments(filter),
  ]);

  const userIds = users.map((u) => u._id);
  const [enrollAgg, studyAgg] = userIds.length
    ? await Promise.all([
        Enrollment.aggregate([
          { $match: { user: { $in: userIds } } },
          { $lookup: { from: 'courses', localField: 'course', foreignField: '_id', as: 'c' } },
          { $unwind: { path: '$c', preserveNullAndEmptyArrays: true } },
          { $group: { _id: '$user', count: { $sum: 1 }, courses: { $push: '$c.title' } } },
        ]),
        Activity.aggregate([
          { $match: { user: { $in: userIds } } },
          { $group: { _id: '$user', totalSeconds: { $sum: '$seconds' }, lastDay: { $max: '$day' } } },
        ]),
      ])
    : [[], []];

  const enrollMap = new Map(enrollAgg.map((e) => [String(e._id), { count: e.count, courses: (e.courses || []).filter(Boolean) }]));
  const studyMap = new Map(studyAgg.map((s) => [String(s._id), { minutes: Math.round(((s.totalSeconds || 0) / 60) * 10) / 10, lastDay: s.lastDay || null }]));

  const enrichedUsers = users.map((u) => {
    const en = enrollMap.get(String(u._id)) || { count: 0, courses: [] };
    const st = studyMap.get(String(u._id)) || { minutes: 0, lastDay: null };
    return {
      ...u,
      enrolledCount: en.count,
      courseTitles: en.courses,
      studiedMinutes: st.minutes,
      lastStudyDay: st.lastDay,
      isDemo: /@learnsphere\.demo$/i.test(u.email || ''),
    };
  });

  res.json({ success: true, users: enrichedUsers, total, page: pageNum, pages: Math.max(1, Math.ceil(total / limitNum)) });
}));

router.patch('/users/:id', asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError(400, 'Invalid user ID.');
  const { status, role } = req.body;
  const update = {};
  if (status !== undefined) {
    if (!['active', 'suspended', 'pending'].includes(status)) throw new AppError(400, 'Invalid status.');
    update.status = status;
  }
  if (role !== undefined) {
    if (!['student', 'instructor'].includes(role)) throw new AppError(400, 'Invalid role transition.');
    update.role = role;
  }
  if (!Object.keys(update).length) throw new AppError(400, 'No valid fields provided.');
  const user = await User.findByIdAndUpdate(req.params.id, update, { returnDocument: 'after' });
  if (!user) throw new AppError(404, 'User not found.');
  await logAudit(req.user._id, 'user.update', 'User', user._id, `Updated ${user.email}: ${JSON.stringify(update)}`);
  res.json({ success: true, user: user.toPublic() });
}));

router.get('/courses', asyncHandler(async (_req, res) => {
  const courses = await Course.find()
    .populate('instructor', 'name email')
    .select('title slug category spokenLanguage level price status rejectionReason enrollmentCount ratingAvg lessonCount createdAt')
    .sort('-createdAt')
    .lean();
  res.json({ success: true, courses });
}));

router.patch('/courses/:id', asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError(400, 'Invalid course ID.');
  const { status, rejectionReason = '' } = req.body;
  if (!['published', 'draft', 'pending', 'rejected', 'archived'].includes(status)) {
    throw new AppError(400, 'Invalid course status.');
  }
  const course = await Course.findByIdAndUpdate(
    req.params.id,
    { status, rejectionReason: status === 'rejected' ? rejectionReason : '' },
    { returnDocument: 'after' }
  );
  if (!course) throw new AppError(404, 'Course not found.');

  await Notification.create({
    user: course.instructor,
    type: 'course_review',
    title: `Course ${status}: ${course.title}`,
    body: status === 'rejected' && rejectionReason ? `Feedback: ${rejectionReason}` : `Your course status is now "${status}".`,
  });
  await logAudit(req.user._id, `course.${status}`, 'Course', course._id, `Set course "${course.title}" to ${status}`, { rejectionReason });
  res.json({ success: true, course });
}));

router.delete('/courses/:id', asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError(400, 'Invalid course ID.');
  const course = await Course.findByIdAndUpdate(req.params.id, { status: 'archived' }, { returnDocument: 'after' });
  if (!course) throw new AppError(404, 'Course not found.');
  await logAudit(req.user._id, 'course.archived', 'Course', course._id, `Archived course "${course.title}"`);
  res.json({ success: true, course });
}));

router.get('/inquiries', asyncHandler(async (_req, res) => {
  const inquiries = await Inquiry.find().sort('-createdAt').limit(50).lean();
  res.json({ success: true, inquiries });
}));

router.patch('/inquiries/:id', asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError(400, 'Invalid inquiry ID.');
  const status = req.body.status === 'resolved' ? 'resolved' : 'open';
  const inquiry = await Inquiry.findByIdAndUpdate(req.params.id, { status }, { returnDocument: 'after' });
  if (!inquiry) throw new AppError(404, 'Inquiry not found.');
  await logAudit(req.user._id, `inquiry.${status}`, 'Inquiry', inquiry._id, `Marked inquiry "${inquiry.subject}" ${status}`);
  res.json({ success: true, inquiry });
}));

router.get('/audit-logs', asyncHandler(async (_req, res) => {
  const logs = await AuditLog.find()
    .populate('actor', 'name email role')
    .sort('-createdAt')
    .limit(100)
    .lean();
  res.json({ success: true, logs });
}));

router.get('/reports/csv', asyncHandler(async (_req, res) => {
  const courses = await Course.find().populate('instructor', 'name').sort('-enrollmentCount').lean();
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [
    ['Title', 'Category', 'Level', 'Status', 'Price', 'Enrollments', 'Lessons', 'Instructor'].join(','),
    ...courses.map((c) => [
      esc(c.title), esc(c.category), esc(c.level), esc(c.status),
      c.price || 0, c.enrollmentCount || 0, c.lessonCount || 0, esc(c.instructor?.name || ''),
    ].join(',')),
  ];
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="learnsphere-courses-report.csv"');
  res.send(lines.join('\n'));
}));

export default router;
