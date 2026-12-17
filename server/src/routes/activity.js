import { Router } from 'express';
import { DailyLearningActivity, LearningActivityEvent } from '../models/ActivityModels.js';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { computeHeatmapStreaks, recordLearningActivity } from '../services/activityService.js';

const router = Router();
router.use(requireAuth);

router.get('/heatmap', asyncHandler(async (req, res) => {
  const since = new Date(Date.now() - 365 * 86400000).toISOString().slice(0, 10);
  const rows = await DailyLearningActivity.find({ user: req.user._id, dateKey: { $gte: since } })
    .sort('dateKey')
    .lean();

  const dateKeys = rows.filter((r) => r.activityCount > 0).map((r) => r.dateKey);
  const streaks = computeHeatmapStreaks(dateKeys);
  const totalStudySeconds = rows.reduce((s, r) => s + (r.studySeconds || 0), 0);

  res.json({
    success: true,
    days: rows,
    stats: {
      activeDays: dateKeys.length,
      currentStreak: streaks.currentStreak,
      longestStreak: streaks.longestStreak,
      totalStudyMinutes: Math.round(totalStudySeconds / 60),
    },
  });
}));

router.get('/daily/:date', asyncHandler(async (req, res) => {
  const events = await LearningActivityEvent.find({ user: req.user._id, dateKey: req.params.date })
    .sort('-createdAt')
    .lean();
  res.json({ success: true, events });
}));

router.post('/dsa-solve', asyncHandler(async (req, res) => {
  const problemId = String(req.body.problemId || '').trim().slice(0, 120);
  if (!problemId) throw new AppError(400, 'problemId is required.');
  const act = await recordLearningActivity({
    userId: req.user._id,
    activityType: 'challenge_solve',
    sourceId: problemId,
    idempotencyKey: `dsa:${req.user._id}:${problemId}`,
    durationSeconds: 180,
  });
  let awardedXp = 0;
  let xp = req.user.xp || 0;
  if (!act.deduplicated) {
    awardedXp = 25;
    const u = await User.findByIdAndUpdate(req.user._id, { $inc: { xp: awardedXp } }, { new: true }).select('xp').lean();
    xp = u?.xp ?? xp + awardedXp;
  }
  res.json({ success: true, deduplicated: !!act.deduplicated, awardedXp, xp });
}));

export default router;
