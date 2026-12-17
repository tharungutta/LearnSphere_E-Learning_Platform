import { Router } from 'express';
import { FlashcardDeck, Flashcard, FlashcardReview } from '../models/FlashcardModels.js';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { calculateSm2 } from '../services/sm2.js';
import { generateAiText, isAiConfigured } from '../services/aiService.js';
import { recordLearningActivity } from '../services/activityService.js';

const router = Router();
router.use(requireAuth);

router.get('/decks', asyncHandler(async (req, res) => {
  const decks = await FlashcardDeck.find({ user: req.user._id }).sort('-updatedAt').lean();
  const counts = await Flashcard.aggregate([
    { $match: { user: req.user._id } },
    { $group: { _id: '$deck', total: { $sum: 1 }, due: { $sum: { $cond: [{ $lte: ['$nextReviewAt', new Date()] }, 1, 0] } } } },
  ]);
  const map = new Map(counts.map((c) => [String(c._id), c]));
  res.json({
    success: true,
    decks: decks.map((d) => ({ ...d, cardCount: map.get(String(d._id))?.total || 0, dueCount: map.get(String(d._id))?.due || 0 })),
  });
}));

router.post('/decks', asyncHandler(async (req, res) => {
  const { title, description = '', courseId = null, sourceType = 'manual' } = req.body;
  if (!title?.trim()) throw new AppError(400, 'Deck title is required.');
  const deck = await FlashcardDeck.create({ user: req.user._id, course: courseId || null, title: title.trim(), description, sourceType });
  res.status(201).json({ success: true, deck });
}));

router.delete('/decks/:id', asyncHandler(async (req, res) => {
  const deck = await FlashcardDeck.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!deck) throw new AppError(404, 'Deck not found.');
  await Flashcard.deleteMany({ deck: deck._id });
  res.json({ success: true });
}));

router.get('/decks/:id/cards', asyncHandler(async (req, res) => {
  const cards = await Flashcard.find({ deck: req.params.id, user: req.user._id }).sort('createdAt').lean();
  res.json({ success: true, cards });
}));

router.post('/decks/:id/cards', asyncHandler(async (req, res) => {
  const deck = await FlashcardDeck.findOne({ _id: req.params.id, user: req.user._id });
  if (!deck) throw new AppError(404, 'Deck not found.');
  const { front, back, tags = [] } = req.body;
  if (!front?.trim() || !back?.trim()) throw new AppError(400, 'Front and back text are required.');
  const card = await Flashcard.create({ user: req.user._id, deck: deck._id, front: front.trim(), back: back.trim(), tags });
  res.status(201).json({ success: true, card });
}));

router.delete('/cards/:id', asyncHandler(async (req, res) => {
  const deleted = await Flashcard.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!deleted) throw new AppError(404, 'Card not found.');
  res.json({ success: true });
}));

router.post('/generate', asyncHandler(async (req, res) => {
  const { title = 'AI Revision Deck', sourceText = '', language = 'English', count = 6 } = req.body;
  if (!sourceText.trim()) throw new AppError(400, 'Provide study notes, transcript, or topic text.');

  let items = [];
  if (isAiConfigured()) {
    const ai = await generateAiText({
      userId: req.user._id,
      systemPrompt: 'Generate concise Q&A flashcards. Return strictly a JSON array of {front, back} objects.',
      messages: [{ role: 'user', content: `Create ${Math.min(12, count)} flashcards in ${language} from:\n${sourceText.slice(0, 6000)}` }],
    });
    try { items = JSON.parse(ai.text.replace(/```json|```/g, '').trim()); } catch {}
  }

  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError(503, 'AI flashcard generation requires GEMINI_API_KEY in server/.env. You can still create custom decks and cards manually.');
  }

  const deck = await FlashcardDeck.create({ user: req.user._id, title, sourceType: 'ai' });
  const cards = await Flashcard.insertMany(
    items.slice(0, 12).map((x) => ({
      user: req.user._id, deck: deck._id, front: String(x.front || '').trim(), back: String(x.back || '').trim(),
    }))
  );
  res.status(201).json({ success: true, deck, cards });
}));

router.get('/due', asyncHandler(async (req, res) => {
  const cards = await Flashcard.find({ user: req.user._id, nextReviewAt: { $lte: new Date() } })
    .populate('deck', 'title')
    .sort('nextReviewAt')
    .limit(30)
    .lean();
  res.json({ success: true, cards });
}));

router.post('/cards/:id/review', asyncHandler(async (req, res) => {
  const { rating } = req.body;
  if (!['again', 'hard', 'good', 'easy'].includes(rating)) throw new AppError(400, 'Invalid rating.');
  const card = await Flashcard.findOne({ _id: req.params.id, user: req.user._id });
  if (!card) throw new AppError(404, 'Flashcard not found.');

  const sm2 = calculateSm2({ interval: card.interval, easeFactor: card.easeFactor, repetitions: card.repetitions, rating });
  Object.assign(card, sm2);
  await card.save();
  await FlashcardReview.create({ user: req.user._id, flashcard: card._id, rating, nextReviewAt: sm2.nextReviewAt });

  await recordLearningActivity({
    userId: req.user._id,
    activityType: 'flashcard_review',
    sourceId: String(card._id),
    idempotencyKey: `${req.user._id}:fc:${card._id}:${new Date().toISOString().slice(0, 13)}`,
    durationSeconds: 30,
  });
  await User.updateOne({ _id: req.user._id }, { $inc: { xp: 5 } });

  res.json({ success: true, card });
}));

router.get('/statistics', asyncHandler(async (req, res) => {
  const [totalCards, dueCards, masteredCards, totalReviews] = await Promise.all([
    Flashcard.countDocuments({ user: req.user._id }),
    Flashcard.countDocuments({ user: req.user._id, nextReviewAt: { $lte: new Date() } }),
    Flashcard.countDocuments({ user: req.user._id, masteryStatus: 'mastered' }),
    FlashcardReview.countDocuments({ user: req.user._id }),
  ]);
  res.json({ success: true, stats: { totalCards, dueCards, masteredCards, totalReviews } });
}));

export default router;
