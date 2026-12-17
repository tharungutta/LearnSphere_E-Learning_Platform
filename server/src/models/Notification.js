import mongoose from 'mongoose';

const s = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, maxlength: 140 },
  body: { type: String, required: true, maxlength: 400 },
  type: { type: String, enum: ['welcome', 'achievement', 'certificate', 'quiz', 'enrollment'], default: 'welcome' },
  read: { type: Boolean, default: false },
}, { timestamps: true });
s.index({ user: 1, createdAt: -1 });
export default mongoose.model('Notification', s);
