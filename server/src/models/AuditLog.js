import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  action: { type: String, required: true, trim: true, index: true },
  targetType: { type: String, required: true, trim: true },
  targetId: { type: String, default: '' },
  summary: { type: String, required: true, maxlength: 400 },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { timestamps: true });

export default mongoose.model('AuditLog', auditLogSchema);
