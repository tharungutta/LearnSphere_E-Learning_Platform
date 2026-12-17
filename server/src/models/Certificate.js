import mongoose from 'mongoose';

const s = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  code: { type: String, required: true, unique: true, index: true },
  recipientName: { type: String, required: true },
  courseTitle: { type: String, required: true },
  instructorName: { type: String, default: 'LearnSphere Faculty' },
  scorePercent: { type: Number, default: 100 },
  issuedAt: { type: Date, default: Date.now },
}, { timestamps: true });
s.index({ user: 1, course: 1 }, { unique: true });
export default mongoose.model('Certificate', s);
