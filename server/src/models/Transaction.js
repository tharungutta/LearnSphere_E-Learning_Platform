import mongoose from 'mongoose';

const s = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  receiptNo: { type: String, required: true, unique: true },
  courseTitle: { type: String, required: true },
  kind: { type: String, enum: ['course', 'plan'], default: 'course' },
  amount: { type: Number, required: true, min: 0 },
  currency: { type: String, default: 'INR' },
  status: { type: String, enum: ['paid', 'free', 'refunded'], default: 'free' },
  paymentMethod: { type: String, default: 'Free Enrollment' },
}, { timestamps: true });
s.index({ user: 1, createdAt: -1 });
export default mongoose.model('Transaction', s);
