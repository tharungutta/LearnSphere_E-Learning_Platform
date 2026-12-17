import mongoose from 'mongoose';

const s = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
  score: { type: Number, required: true, min: 0 },
  total: { type: Number, required: true, min: 1 },
  percent: { type: Number, required: true, min: 0, max: 100 },
  passed: { type: Boolean, required: true },
  proctored: { type: Boolean, default: true },
  tabWarnings: { type: Number, default: 0, min: 0 },
  cameraActive: { type: Boolean, default: false },
  micActive: { type: Boolean, default: false },
  answers: [{ type: Number }],
}, { timestamps: true });
s.index({ user: 1, createdAt: -1 });
export default mongoose.model('QuizAttempt', s);
