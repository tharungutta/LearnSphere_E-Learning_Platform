import mongoose from 'mongoose';

const driveAssetSchema = new mongoose.Schema({
  fileId: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  mimeType: { type: String, default: 'application/octet-stream' },
  data: { type: Buffer },
  textContent: { type: String, default: '' },
  size: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model('DriveAsset', driveAssetSchema);
