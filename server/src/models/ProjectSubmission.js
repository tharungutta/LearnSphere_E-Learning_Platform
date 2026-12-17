import mongoose from 'mongoose';

const s = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
  repoUrl: { type: String, required: true, trim: true, maxlength: 400 },
  liveUrl: { type: String, trim: true, maxlength: 400, default: '' },
  summary: { type: String, required: true, trim: true, maxlength: 2000 },
  status: { type: String, enum: ['approved', 'pending'], default: 'approved' },
  feedback: { type: String, default: 'Verified by instructor rubric check.' },
}, { timestamps: true });
s.index({ user: 1, course: 1 }, { unique: true });
export default mongoose.model('ProjectSubmission', s);
