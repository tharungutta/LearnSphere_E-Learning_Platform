import { Router } from 'express';
import Discussion from '../models/Discussion.js';
import Inquiry from '../models/Inquiry.js';
import LiveSession from '../models/LiveSession.js';
import Message from '../models/Message.js';
import User from '../models/User.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../utils/AppError.js';

const router = Router();

router.get('/discussions', optionalAuth, asyncHandler(async (req, res) => {
  const { courseId = '', lessonId = '', tag = '', q = '' } = req.query;
  const filter = {};
  if (courseId) filter.course = courseId;
  if (lessonId) filter.lessonId = lessonId;
  if (tag) filter.tags = tag;
  if (q) filter.$or = [{ title: { $regex: q, $options: 'i' } }, { body: { $regex: q, $options: 'i' } }];

  const threads = await Discussion.find(filter)
    .populate('author', 'name avatar role headline')
    .populate('course', 'title slug')
    .populate('replies.author', 'name avatar role')
    .sort('-createdAt')
    .limit(50)
    .lean();

  res.json({ success: true, threads });
}));

router.post('/discussions', requireAuth, asyncHandler(async (req, res) => {
  const { title, body, courseId = null, lessonId = '', tags = [] } = req.body;
  if (!title?.trim() || !body?.trim()) throw new AppError(400, 'Title and question details are required.');
  const thread = await Discussion.create({
    author: req.user._id,
    course: courseId || null,
    lessonId,
    title: title.trim(),
    body: body.trim(),
    tags: Array.isArray(tags) ? tags.slice(0, 4) : [],
  });
  const populated = await Discussion.findById(thread._id)
    .populate('author', 'name avatar role headline')
    .populate('course', 'title slug')
    .lean();
  res.status(201).json({ success: true, thread: populated });
}));

router.post('/discussions/:id/vote', requireAuth, asyncHandler(async (req, res) => {
  const { direction } = req.body; // 'up' | 'down'
  const thread = await Discussion.findById(req.params.id);
  if (!thread) throw new AppError(404, 'Discussion not found.');
  const uid = String(req.user._id);
  thread.upvotes = thread.upvotes.filter((id) => String(id) !== uid);
  thread.downvotes = thread.downvotes.filter((id) => String(id) !== uid);
  if (direction === 'up') thread.upvotes.push(req.user._id);
  if (direction === 'down') thread.downvotes.push(req.user._id);
  await thread.save();
  res.json({ success: true, upvotes: thread.upvotes.length, downvotes: thread.downvotes.length });
}));

router.post('/discussions/:id/reply', requireAuth, asyncHandler(async (req, res) => {
  const body = String(req.body.body || '').trim();
  if (!body) throw new AppError(400, 'Reply text is required.');
  const thread = await Discussion.findById(req.params.id);
  if (!thread) throw new AppError(404, 'Discussion not found.');
  thread.replies.push({
    author: req.user._id,
    body,
    isInstructorReply: req.user.role === 'instructor' || req.user.role === 'admin',
  });
  await thread.save();
  const updated = await Discussion.findById(thread._id)
    .populate('author', 'name avatar role headline')
    .populate('course', 'title slug')
    .populate('replies.author', 'name avatar role')
    .lean();
  res.status(201).json({ success: true, thread: updated });
}));

router.get('/live', asyncHandler(async (_req, res) => {
  const sessions = await LiveSession.find()
    .populate('instructor', 'name avatar specialty headline')
    .populate('course', 'title slug')
    .sort('scheduledAt')
    .lean();
  res.json({ success: true, sessions });
}));

router.post('/contact', asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name?.trim() || !email?.trim() || !subject?.trim() || !message?.trim()) {
    throw new AppError(400, 'Please fill in all contact fields.');
  }
  const inquiry = await Inquiry.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    subject: subject.trim(),
    message: message.trim(),
  });
  res.status(201).json({ success: true, inquiry });
}));

router.get('/messages', requireAuth, asyncHandler(async (req, res) => {
  const messages = await Message.find({
    $or: [{ sender: req.user._id }, { recipient: req.user._id }],
  })
    .populate('sender', 'name avatar role')
    .populate('recipient', 'name avatar role')
    .sort('createdAt')
    .limit(100)
    .lean();
  const contacts = await User.find({ role: { $in: ['instructor', 'student'] }, _id: { $ne: req.user._id }, status: 'active' })
    .select('name avatar role specialty headline')
    .limit(20)
    .lean();
  res.json({ success: true, messages, contacts });
}));

router.post('/messages', requireAuth, asyncHandler(async (req, res) => {
  const { recipientId, body, courseId = null } = req.body;
  if (!recipientId || !body?.trim()) throw new AppError(400, 'Recipient and message body are required.');
  const msg = await Message.create({
    sender: req.user._id,
    recipient: recipientId,
    course: courseId || null,
    body: body.trim(),
  });
  const populated = await Message.findById(msg._id)
    .populate('sender', 'name avatar role')
    .populate('recipient', 'name avatar role')
    .lean();
  res.status(201).json({ success: true, message: populated });
}));

export default router;
