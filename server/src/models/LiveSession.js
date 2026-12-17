import mongoose from 'mongoose';

const liveSessionSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  topic: { type: String, required: true, trim: true, maxlength: 80 },
  spokenLanguage: { type: String, enum: ['English', 'Telugu'], default: 'English' },
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', default: null },
  scheduledAt: { type: Date, required: true },
  durationMin: { type: Number, default: 60 },
  roomCode: { type: String, required: true },
  status: { type: String, enum: ['upcoming', 'live', 'ended'], default: 'upcoming' },
  attendeesCount: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model('LiveSession', liveSessionSchema);
