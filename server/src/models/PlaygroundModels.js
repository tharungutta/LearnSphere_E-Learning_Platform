import mongoose from 'mongoose';

const savedProgramSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  language: { type: String, enum: ['javascript', 'python', 'java', 'c', 'cpp'], required: true },
  sourceCode: { type: String, required: true, maxlength: 50000 },
  standardInput: { type: String, default: '', maxlength: 10000 },
}, { timestamps: true });

const codeExecutionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  program: { type: mongoose.Schema.Types.ObjectId, ref: 'SavedProgram', default: null },
  language: { type: String, required: true },
  status: { type: String, default: 'completed' },
  stdout: { type: String, default: '' },
  stderr: { type: String, default: '' },
  executionTimeMs: { type: Number, default: 0 },
  memoryKb: { type: Number, default: 0 },
}, { timestamps: true });

export const SavedProgram = mongoose.model('SavedProgram', savedProgramSchema);
export const CodeExecution = mongoose.model('CodeExecution', codeExecutionSchema);
