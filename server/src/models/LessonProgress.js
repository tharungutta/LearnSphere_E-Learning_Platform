import mongoose from 'mongoose';

const intervalSchema = new mongoose.Schema({
  start: { type: Number, min: 0, required: true },
  end: { type: Number, min: 0, required: true },
}, { _id: false });

const s = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  lesson: { type: mongoose.Schema.Types.ObjectId, required: true },
  positionSec: { type: Number, default: 0, min: 0 },
  durationSec: { type: Number, default: 0, min: 0 },
  watchedIntervals: [intervalSchema],
  completed: { type: Boolean, default: false },
  lastWatchedAt: { type: Date, default: Date.now },
  version: { type: Number, default: 1 },
}, { timestamps: true });

s.index({ user: 1, lesson: 1 }, { unique: true });
s.index({ user: 1, course: 1 });
s.index({ user: 1, lastWatchedAt: -1 });
export default mongoose.model('LessonProgress', s);
