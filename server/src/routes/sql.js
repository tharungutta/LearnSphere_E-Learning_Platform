import { Router } from 'express';
import { SavedSQLQuery, SQLSubmission } from '../models/SQLModels.js';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { SQL_DATASETS, gradeSqlExercise } from '../services/sqlDatasets.js';
import { recordLearningActivity } from '../services/activityService.js';

const router = Router();
router.use(requireAuth);

router.get('/datasets', (_req, res) => {
  res.json({ success: true, datasets: SQL_DATASETS });
});

router.get('/datasets/:id', (req, res) => {
  const dataset = SQL_DATASETS.find((d) => d.id === req.params.id);
  if (!dataset) throw new AppError(404, 'Dataset not found.');
  res.json({ success: true, dataset });
});

router.post('/exercises/:id/submit', asyncHandler(async (req, res) => {
  const { datasetId, query } = req.body;
  if (!datasetId || !query?.trim()) throw new AppError(400, 'datasetId and SQL query are required.');
  const grade = await gradeSqlExercise({ datasetId, exerciseId: req.params.id, userSql: query });
  const submission = await SQLSubmission.create({
    user: req.user._id,
    exerciseId: req.params.id,
    datasetId,
    query,
    passed: grade.passed,
    feedback: grade.feedback,
  });

  if (grade.passed) {
    const act = await recordLearningActivity({
      userId: req.user._id,
      activityType: 'sql_exercise',
      sourceId: req.params.id,
      idempotencyKey: `${req.user._id}:sql:${req.params.id}`,
      durationSeconds: 180,
    });
    if (!act.deduplicated) {
      await User.updateOne({ _id: req.user._id }, { $inc: { xp: 30 } });
    }
  }

  res.json({ success: true, submission, ...grade });
}));

router.get('/queries', asyncHandler(async (req, res) => {
  const queries = await SavedSQLQuery.find({ user: req.user._id }).sort('-updatedAt').limit(50).lean();
  res.json({ success: true, queries });
}));

router.post('/queries', asyncHandler(async (req, res) => {
  const { datasetId, title, query } = req.body;
  if (!datasetId || !title?.trim() || !query?.trim()) throw new AppError(400, 'All fields are required.');
  const saved = await SavedSQLQuery.create({ user: req.user._id, datasetId, title: title.trim(), query });
  res.status(201).json({ success: true, query: saved });
}));

router.delete('/queries/:id', asyncHandler(async (req, res) => {
  const deleted = await SavedSQLQuery.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!deleted) throw new AppError(404, 'Saved query not found.');
  res.json({ success: true });
}));

export default router;
