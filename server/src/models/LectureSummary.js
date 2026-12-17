import mongoose from 'mongoose';

const lectureSummarySchema = new mongoose.Schema({
  lessonId: { type: String, required: true, index: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
  transcriptVersion: { type: String, required: true },
  language: { type: String, enum: ['English', 'Telugu', 'Hindi'], default: 'English' },
  summaryType: { type: String, enum: ['concise', 'detailed'], default: 'detailed' },
  overview: { type: String, default: '' },
  keyConcepts: [{ term: String, definition: String }],
  detailedNotes: [String],
  chapters: [{ timestamp: String, title: String, summary: String }],
  revisionQuestions: [{ question: String, answer: String }],
  generationStatus: { type: String, enum: ['ready', 'failed'], default: 'ready' },
}, { timestamps: true });

lectureSummarySchema.index({ lessonId: 1, transcriptVersion: 1, language: 1, summaryType: 1 }, { unique: true });
export default mongoose.model('LectureSummary', lectureSummarySchema);
