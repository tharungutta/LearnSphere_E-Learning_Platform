import mongoose from 'mongoose';

const savedSqlSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  datasetId: { type: String, required: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  query: { type: String, required: true, maxlength: 10000 },
}, { timestamps: true });

const sqlSubmissionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  exerciseId: { type: String, required: true, index: true },
  datasetId: { type: String, required: true },
  query: { type: String, required: true },
  passed: { type: Boolean, default: false },
  feedback: { type: String, default: '' },
}, { timestamps: true });

export const SavedSQLQuery = mongoose.model('SavedSQLQuery', savedSqlSchema);
export const SQLSubmission = mongoose.model('SQLSubmission', sqlSubmissionSchema);
