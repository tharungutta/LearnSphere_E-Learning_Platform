import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  activityType: {
    type: String,
    enum: ['video_watch', 'lesson_complete', 'course_complete', 'quiz_attempt', 'challenge_solve', 'sql_exercise', 'flashcard_review', 'roadmap_milestone', 'focus_study'],
    required: true,
  },
  sourceId: { type: String, default: '' },
  idempotencyKey: { type: String, required: true, unique: true },
  durationSeconds: { type: Number, default: 0, min: 0 },
  dateKey: { type: String, required: true, index: true },
}, { timestamps: true });

const dailySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  dateKey: { type: String, required: true },
  activityCount: { type: Number, default: 0 },
  studySeconds: { type: Number, default: 0 },
  lessonsCompleted: { type: Number, default: 0 },
  quizzesCompleted: { type: Number, default: 0 },
  challengesSolved: { type: Number, default: 0 },
  flashcardsReviewed: { type: Number, default: 0 },
  sqlExercisesCompleted: { type: Number, default: 0 },
}, { timestamps: true });

dailySchema.index({ user: 1, dateKey: 1 }, { unique: true });

export const LearningActivityEvent = mongoose.model('LearningActivityEvent', eventSchema);
export const DailyLearningActivity = mongoose.model('DailyLearningActivity', dailySchema);
