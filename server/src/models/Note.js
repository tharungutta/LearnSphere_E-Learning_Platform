import mongoose from 'mongoose';
const s = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  lesson: { type: mongoose.Schema.Types.ObjectId, required: true },
  timestampSec: { type: Number, default: 0, min: 0 },
  text: { type: String, required: true, maxlength: 2000 },
}, { timestamps: true });
s.index({ user: 1, lesson: 1, timestampSec: 1 });
export default mongoose.model('Note', s);
