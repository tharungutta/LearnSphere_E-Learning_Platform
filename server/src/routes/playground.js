import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { SavedProgram, CodeExecution } from '../models/PlaygroundModels.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { executeIsolatedCode, SUPPORTED_LANGUAGES } from '../services/executionService.js';

const router = Router();
router.use(requireAuth);
const execLimiter = rateLimit({ windowMs: 60 * 1000, limit: 25 });

router.get('/languages', (_req, res) => {
  res.json({ success: true, languages: SUPPORTED_LANGUAGES });
});

router.post('/execute', execLimiter, asyncHandler(async (req, res) => {
  const { language, sourceCode, stdin = '', programId = null } = req.body;
  if (!sourceCode || !language) throw new AppError(400, 'Language and source code are required.');
  const result = await executeIsolatedCode({ language, sourceCode, stdin });
  const execution = await CodeExecution.create({
    user: req.user._id,
    program: programId || null,
    language,
    ...result,
  });
  res.json({ success: true, execution });
}));

router.get('/programs', asyncHandler(async (req, res) => {
  const programs = await SavedProgram.find({ user: req.user._id }).sort('-updatedAt').limit(50).lean();
  res.json({ success: true, programs });
}));

router.post('/programs', asyncHandler(async (req, res) => {
  const { title, language, sourceCode, standardInput = '' } = req.body;
  if (!title?.trim() || !sourceCode) throw new AppError(400, 'Title and source code are required.');
  const program = await SavedProgram.create({
    user: req.user._id, title: title.trim(), language, sourceCode, standardInput,
  });
  res.status(201).json({ success: true, program });
}));

router.patch('/programs/:id', asyncHandler(async (req, res) => {
  const program = await SavedProgram.findOne({ _id: req.params.id, user: req.user._id });
  if (!program) throw new AppError(404, 'Program not found.');
  for (const k of ['title', 'language', 'sourceCode', 'standardInput']) {
    if (req.body[k] !== undefined) program[k] = req.body[k];
  }
  await program.save();
  res.json({ success: true, program });
}));

router.delete('/programs/:id', asyncHandler(async (req, res) => {
  const deleted = await SavedProgram.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!deleted) throw new AppError(404, 'Program not found.');
  res.json({ success: true });
}));

export default router;
