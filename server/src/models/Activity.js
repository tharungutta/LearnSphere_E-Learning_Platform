import mongoose from 'mongoose';
// One document per user per UTC day: seconds actually spent learning.
const s = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  day: { type: String, required: true }, // YYYY-MM-DD
  seconds: { type: Number, default: 0 },
}, { timestamps: true });
s.index({ user: 1, day: 1 }, { unique: true });
export default mongoose.model('Activity', s);
