import mongoose from 'mongoose';
const s = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  lastLessonId: { type: mongoose.Schema.Types.ObjectId },
  completedLessons: [{ type: mongoose.Schema.Types.ObjectId }],
  progressPercent: { type: Number, default: 0 },
  lastAccessedAt: { type: Date, default: Date.now },
}, { timestamps: true });
s.index({ user: 1, course: 1 }, { unique: true });
export default mongoose.model('Enrollment', s);
