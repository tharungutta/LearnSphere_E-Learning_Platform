import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { CodingChallenge, CodingSubmission, DailyChallenge } from '../models/ChallengeModels.js';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { CHALLENGE_BANK } from '../services/challengeBank.js';
import { executeIsolatedCode } from '../services/executionService.js';
import { getPlatformDateKey, recordLearningActivity } from '../services/activityService.js';

const router = Router();
router.use(requireAuth);
const subLimiter = rateLimit({ windowMs: 60 * 1000, limit: 20 });

async function ensureChallengesSeeded() {
  if (await CodingChallenge.countDocuments() === 0) {
    await CodingChallenge.insertMany(CHALLENGE_BANK);
  }
}

router.get('/daily', asyncHandler(async (_req, res) => {
  await ensureChallengesSeeded();
  const dateKey = getPlatformDateKey();
  let daily = await DailyChallenge.findOne({ dateKey }).populate('challenge', '-hiddenTestCases').lean();
  if (!daily) {
    const all = await CodingChallenge.find().sort('orderIndex').select('_id').lean();
    const dayNum = Math.floor(Date.now() / 86400000);
    const chosen = all[dayNum % all.length];
    try {
      await DailyChallenge.create({ dateKey, challenge: chosen._id });
    } catch (e) { if (e.code !== 11000) throw e; }
    daily = await DailyChallenge.findOne({ dateKey }).populate('challenge', '-hiddenTestCases').lean();
  }
  res.json({ success: true, dateKey, challenge: daily.challenge });
}));

router.get('/', asyncHandler(async (req, res) => {
  await ensureChallengesSeeded();
  const { difficulty = '', category = '' } = req.query;
  const filter = {};
  if (difficulty && difficulty !== 'all') filter.difficulty = difficulty;
  if (category && category !== 'all') filter.category = category;
  const challenges = await CodingChallenge.find(filter).select('-hiddenTestCases -editorial').sort('orderIndex').lean();
  const solved = await CodingSubmission.distinct('challenge', { user: req.user._id, status: 'Accepted' });
  const solvedSet = new Set(solved.map(String));
  res.json({
    success: true,
    challenges: challenges.map((c) => ({ ...c, solved: solvedSet.has(String(c._id)) })),
  });
}));

router.get('/my/submissions', asyncHandler(async (req, res) => {
  const submissions = await CodingSubmission.find({ user: req.user._id })
    .populate('challenge', 'title slug difficulty')
    .sort('-createdAt')
    .limit(30)
    .lean();
  res.json({ success: true, submissions });
}));

router.get('/:slug', asyncHandler(async (req, res) => {
  await ensureChallengesSeeded();
  const challenge = await CodingChallenge.findOne({ slug: req.params.slug }).select('-hiddenTestCases').lean();
  if (!challenge) throw new AppError(404, 'Challenge not found.');
  res.json({ success: true, challenge });
}));

router.post('/:id/run', subLimiter, asyncHandler(async (req, res) => {
  const challenge = await CodingChallenge.findById(req.params.id).lean();
  if (!challenge) throw new AppError(404, 'Challenge not found.');
  const { language, sourceCode, stdin } = req.body;
  const sampleIn = stdin !== undefined ? stdin : (challenge.examples?.[0]?.input || '');
  const result = await executeIsolatedCode({ language, sourceCode, stdin: sampleIn });
  res.json({ success: true, result });
}));

router.post('/:id/submit', subLimiter, asyncHandler(async (req, res) => {
  const challenge = await CodingChallenge.findById(req.params.id).lean();
  if (!challenge) throw new AppError(404, 'Challenge not found.');
  const { language, sourceCode } = req.body;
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

  const alreadySolved = await CodingSubmission.exists({ user: req.user._id, challenge: challenge._id, status: 'Accepted' });
  let xpAwarded = 0;
  if (finalStatus === 'Accepted' && !alreadySolved) {
    xpAwarded = challenge.xpReward || 50;
    await User.updateOne({ _id: req.user._id }, { $inc: { xp: xpAwarded } });
    await recordLearningActivity({
      userId: req.user._id,
      activityType: 'challenge_solve',
      sourceId: String(challenge._id),
      idempotencyKey: `${req.user._id}:challenge:${challenge._id}`,
      durationSeconds: 300,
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
    xpAwarded,
  });

  res.status(201).json({ success: true, submission });
}));

export default router;
