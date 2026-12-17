import mongoose from 'mongoose';

const quizQuestionSchema = new mongoose.Schema({
  prompt: { type: String, required: true, trim: true },
  options: [{ type: String, required: true }],
  correctIndex: { type: Number, required: true, min: 0 },
  explanation: { type: String, default: '' },
}, { _id: false });

const attachmentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  url: { type: String, required: true },
  fileType: { type: String, default: 'pdf' },
}, { _id: false });

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  type: { type: String, enum: ['youtube', 'mp4', 'gdrive'], required: true },
  source: { type: String, required: true },
  durationSec: { type: Number, default: 0, min: 0 },
  isFreePreview: { type: Boolean, default: false },
  summary: { type: String, default: '', maxlength: 600 },
  transcript: { type: String, default: '' },
  attachments: [attachmentSchema],
  lessonQuiz: [quizQuestionSchema],
});
const moduleSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  lessons: [lessonSchema],
});

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 140 },
  slug: { type: String, required: true, unique: true, index: true },
  tagline: { type: String, maxlength: 200, default: '' },
  description: { type: String, required: true, maxlength: 5000 },
  category: { type: String, required: true, index: true },
  language: { type: String, default: 'General', index: true },
  spokenLanguage: { type: String, enum: ['English', 'Telugu'], default: 'English', index: true },
  creatorChannel: { type: String, default: '' },
  youtubeViews: { type: String, default: '' },
  bestseller: { type: Boolean, default: false },
  level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner', index: true },
  price: { type: Number, default: 0, min: 0 },
  originalPrice: { type: Number, default: 0, min: 0 },
  thumbnail: { type: String, default: '' },
  outcomes: [String],
  requirements: [String],
  resources: [{
    title: { type: String, required: true },
    url: { type: String, required: true },
    fileType: { type: String, default: 'pdf' },
  }],
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  modules: [moduleSchema],
  quiz: {
    title: { type: String, default: '25-Question Proctored Assessment' },
    passingPercent: { type: Number, default: 70, min: 1, max: 100 },
    durationMin: { type: Number, default: 30 },
    questions: [quizQuestionSchema],
  },
  project: {
    title: { type: String, default: 'Instructor Capstone Project' },
    brief: { type: String, default: 'Build and submit a working repository demonstrating core concepts from this course.' },
    deliverables: [String],
  },
  status: { type: String, enum: ['draft', 'pending', 'published', 'rejected', 'archived'], default: 'draft', index: true },
  rejectionReason: { type: String, default: '', maxlength: 500 },
  lessonCount: { type: Number, default: 0 },
  totalDurationSec: { type: Number, default: 0 },
  ratingAvg: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  enrollmentCount: { type: Number, default: 0 },
}, { timestamps: true });

courseSchema.index({ title: 'text', tagline: 'text', description: 'text', language: 'text', creatorChannel: 'text' }, { language_override: 'textLang' });

courseSchema.pre('save', function totals() {
  let count = 0; let dur = 0;
  for (const m of this.modules) for (const l of m.lessons) { count += 1; dur += l.durationSec || 0; }
  this.lessonCount = count; this.totalDurationSec = dur;
});
export default mongoose.model('Course', courseSchema);
