import mongoose from 'mongoose';

const milestoneSchema = new mongoose.Schema({
  id: { type: String, required: true },
  title: { type: String, required: true },
  stage: { type: String, required: true },
  description: { type: String, default: '' },
  topics: [String],
  linkedCourseSlug: { type: String, default: '' },
  linkedCourseTitle: { type: String, default: '' },
  prerequisites: [String],
  estimatedHours: { type: Number, default: 6 },
  status: { type: String, enum: ['locked', 'in_progress', 'completed', 'skipped'], default: 'in_progress' },
  completedAt: { type: Date, default: null },
}, { _id: false });

const dayPlanSchema = new mongoose.Schema({
  day: { type: Number, required: true },
  stage: { type: String, required: true },
  focusTopic: { type: String, required: true },
  tasks: [String],
}, { _id: false });

const userRoadmapSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  targetRole: { type: String, required: true },
  experienceLevel: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  weeklyStudyHours: { type: Number, default: 8, min: 1, max: 60 },
  targetDays: { type: Number, default: 30, min: 3, max: 365 },
  preferredLanguage: { type: String, default: 'English' },
  targetDate: { type: Date },
  milestones: [milestoneSchema],
  dayWisePlan: [dayPlanSchema],
  progressPercent: { type: Number, default: 0 },
}, { timestamps: true });

export const UserRoadmap = mongoose.model('UserRoadmap', userRoadmapSchema);
