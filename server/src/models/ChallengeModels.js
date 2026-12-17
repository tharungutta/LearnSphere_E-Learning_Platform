import mongoose from 'mongoose';

const testCaseSchema = new mongoose.Schema({
  input: { type: String, default: '' },
  expectedOutput: { type: String, required: true },
  isHidden: { type: Boolean, default: true },
}, { _id: false });

const codingChallengeSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, index: true },
  description: { type: String, required: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'easy', index: true },
  category: { type: String, required: true, index: true },
  constraints: [String],
  examples: [{ input: String, output: String, explanation: String }],
  hiddenTestCases: [testCaseSchema],
  starterCode: {
    javascript: String,
    python: String,
    java: String,
    c: String,
    cpp: String,
  },
  editorial: { type: String, default: '' },
  hints: [String],
  xpReward: { type: Number, default: 50 },
  orderIndex: { type: Number, default: 0 },
}, { timestamps: true });

const codingSubmissionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  challenge: { type: mongoose.Schema.Types.ObjectId, ref: 'CodingChallenge', required: true, index: true },
  language: { type: String, required: true },
  sourceCode: { type: String, required: true },
  status: {
    type: String,
    enum: ['Accepted', 'Wrong Answer', 'Compilation Error', 'Runtime Error', 'Time Limit Exceeded', 'Execution Service Error'],
    default: 'Accepted',
  },
  passedTestCount: { type: Number, default: 0 },
  totalTestCount: { type: Number, default: 0 },
  executionTimeMs: { type: Number, default: 0 },
  memoryKb: { type: Number, default: 0 },
  xpAwarded: { type: Number, default: 0 },
}, { timestamps: true });

const dailyChallengeSchema = new mongoose.Schema({
  dateKey: { type: String, required: true, unique: true, index: true },
  challenge: { type: mongoose.Schema.Types.ObjectId, ref: 'CodingChallenge', required: true },
}, { timestamps: true });

export const CodingChallenge = mongoose.model('CodingChallenge', codingChallengeSchema);
export const CodingSubmission = mongoose.model('CodingSubmission', codingSubmissionSchema);
export const DailyChallenge = mongoose.model('DailyChallenge', dailyChallengeSchema);
