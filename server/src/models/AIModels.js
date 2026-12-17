import mongoose from 'mongoose';

const aiConversationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', default: null },
  lessonId: { type: String, default: '' },
  title: { type: String, required: true, trim: true, maxlength: 140 },
  language: { type: String, enum: ['English', 'Telugu', 'Hindi'], default: 'English' },
  difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'intermediate' },
  socraticMode: { type: Boolean, default: false },
}, { timestamps: true });

const aiMessageSchema = new mongoose.Schema({
  conversation: { type: mongoose.Schema.Types.ObjectId, ref: 'AIConversation', required: true, index: true },
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true, maxlength: 16000 },
  provider: { type: String, default: 'gemini' },
  tokenUsage: { type: Number, default: 0 },
}, { timestamps: true });

export const AIConversation = mongoose.model('AIConversation', aiConversationSchema);
export const AIMessage = mongoose.model('AIMessage', aiMessageSchema);
