import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { DailyLearningActivity, LearningActivityEvent } from '../models/ActivityModels.js';
import { CodingChallenge, CodingSubmission } from '../models/ChallengeModels.js';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { computeHeatmapStreaks, recordLearningActivity } from '../services/activityService.js';
import { CHALLENGE_BANK } from '../services/challengeBank.js';
import { executeIsolatedCode } from '../services/executionService.js';

const router = Router();
router.use(requireAuth);

const solveLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  message: { success: false, message: 'Too many code verification attempts. Please wait a minute.' },
});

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

/* Trusted backend verification for coding/DSA solutions before awarding XP */
router.post('/dsa-solve', solveLimiter, asyncHandler(async (req, res) => {
  const problemId = String(req.body.problemId || '').trim().slice(0, 120);
  const language = String(req.body.language || '').trim().toLowerCase();
  const sourceCode = String(req.body.sourceCode || '');

  if (!problemId) throw new AppError(400, 'problemId is required.');
  if (!language || !sourceCode.trim()) {
    throw new AppError(400, 'Verified solution code and language are required to earn XP.');
  }
  if (sourceCode.length > 32000) {
    throw new AppError(400, 'Source code exceeds 32KB limit.');
  }

  if (await CodingChallenge.countDocuments() === 0) {
    await CodingChallenge.insertMany(CHALLENGE_BANK);
  }
  const challenge = await CodingChallenge.findOne({ slug: problemId }).lean();
  if (!challenge) {
    throw new AppError(404, 'Unknown verified problem ID. Submit via a valid challenge slug.');
  }

  const tests = challenge.hiddenTestCases || [];
  let passed = 0;
  let finalStatus = 'Accepted';
  let totalTime = 0;

  for (const tc of tests) {
    const exec = await executeIsolatedCode({ language, sourceCode, stdin: tc.input });
    totalTime += exec.executionTimeMs || 0;
    if (exec.status !== 'Accepted') {
      finalStatus = exec.status;
      break;
    }
    if (exec.stdout.trim() === tc.expectedOutput.trim()) passed += 1;
    else { finalStatus = 'Wrong Answer'; break; }
  }

  const alreadySolved = await CodingSubmission.exists({
    user: req.user._id,
    challenge: challenge._id,
    status: 'Accepted',
  });

  let awardedXp = 0;
  let xp = req.user.xp || 0;
  if (finalStatus === 'Accepted' && !alreadySolved) {
    awardedXp = challenge.xpReward || 25;
    const u = await User.findByIdAndUpdate(
      req.user._id,
      { $inc: { xp: awardedXp } },
      { returnDocument: 'after' }
    ).select('xp').lean();
    xp = u?.xp ?? xp + awardedXp;

    await recordLearningActivity({
      userId: req.user._id,
      activityType: 'challenge_solve',
      sourceId: problemId,
      idempotencyKey: `dsa:${req.user._id}:${problemId}`,
      durationSeconds: 180,
    });
  }

  const submission = await CodingSubmission.create({
    user: req.user._id,
    challenge: challenge._id,
    language,
    sourceCode,
    status: finalStatus,
    passedTestCount: passed,
    totalTestCount: tests.length,
    executionTimeMs: totalTime,
    xpAwarded: awardedXp,
  });

  res.json({
    success: finalStatus === 'Accepted',
    status: finalStatus,
    passed,
    total: tests.length,
    deduplicated: Boolean(alreadySolved),
    awardedXp,
    xp,
    submission,
  });
}));

export default router;
