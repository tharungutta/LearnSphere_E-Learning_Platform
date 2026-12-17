import mongoose from 'mongoose';

const deckSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', default: null },
  title: { type: String, required: true, trim: true, maxlength: 140 },
  description: { type: String, default: '', maxlength: 400 },
  sourceType: { type: String, enum: ['manual', 'notes', 'transcript', 'ai'], default: 'manual' },
}, { timestamps: true });

const cardSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  deck: { type: mongoose.Schema.Types.ObjectId, ref: 'FlashcardDeck', required: true, index: true },
  front: { type: String, required: true, trim: true, maxlength: 1000 },
  back: { type: String, required: true, trim: true, maxlength: 2000 },
  tags: [String],
  nextReviewAt: { type: Date, default: Date.now, index: true },
  interval: { type: Number, default: 0 },
  easeFactor: { type: Number, default: 2.5 },
  repetitions: { type: Number, default: 0 },
  masteryStatus: { type: String, enum: ['new', 'learning', 'mastered'], default: 'new' },
}, { timestamps: true });

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  flashcard: { type: mongoose.Schema.Types.ObjectId, ref: 'Flashcard', required: true },
  rating: { type: String, enum: ['again', 'hard', 'good', 'easy'], required: true },
  nextReviewAt: { type: Date, required: true },
}, { timestamps: true });

export const FlashcardDeck = mongoose.model('FlashcardDeck', deckSchema);
export const Flashcard = mongoose.model('Flashcard', cardSchema);
export const FlashcardReview = mongoose.model('FlashcardReview', reviewSchema);
