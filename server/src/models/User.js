import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const achievementSchema = new mongoose.Schema({
  key: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  icon: { type: String, default: 'trophy' },
  unlockedAt: { type: Date, default: Date.now },
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, select: false },
  authProvider: { type: String, enum: ['local', 'google'], default: 'local' },
  googleId: { type: String, sparse: true, index: true },
  avatar: { type: String, default: '' },
  role: { type: String, enum: ['student', 'instructor', 'admin'], default: 'student', index: true },
  status: { type: String, enum: ['active', 'suspended', 'pending'], default: 'active' },
  specialty: { type: String, maxlength: 100, default: '' },
  experienceYears: { type: Number, default: 0, min: 0, max: 60 },
  certFile: { type: String, default: '' },
  resumeFile: { type: String, default: '' },
  currentRole: { type: String, maxlength: 80, default: '' },
  targetJob: { type: String, maxlength: 80, default: '' },
  preferredStack: { type: String, maxlength: 120, default: '' },
  learningStyle: { type: String, maxlength: 60, default: '' },
  rejectionReason: { type: String, maxlength: 400, default: '' },
  refreshTokens: [{
    tokenHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
  }],
  headline: { type: String, maxlength: 140, default: 'Learner' },
  bio: { type: String, maxlength: 1000, default: '' },
  interests: [{ type: String, maxlength: 40 }],
  goal: { type: String, maxlength: 60, default: '' },
  weeklyStudyGoalMin: { type: Number, default: 360, min: 30, max: 3000 },
  showOnLeaderboard: { type: Boolean, default: true },
  plan: { type: String, enum: ['free', 'pro', 'ultra'], default: 'free' },
  planBilling: { type: String, enum: ['monthly', 'yearly'], default: 'monthly' },
  planUpdatedAt: { type: Date },
  xp: { type: Number, default: 0, min: 0 },
  streakBonusDays: { type: Number, default: 0, min: 0 },
  achievements: [achievementSchema],
  onboarded: { type: Boolean, default: false },
  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  recentlyViewed: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
}, { timestamps: true });

userSchema.pre('save', async function hash() {
  if (!this.password || !this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});
userSchema.methods.verifyPassword = function verifyPassword(plain) {
  if (!this.password) return false;
  return bcrypt.compare(plain, this.password);
};
userSchema.methods.toPublic = function toPublic() {
  return {
    id: this._id, name: this.name, email: this.email, role: this.role, status: this.status,
    authProvider: this.authProvider, avatar: this.avatar,
    headline: this.headline, bio: this.bio, interests: this.interests, goal: this.goal,
    specialty: this.specialty || '', experienceYears: this.experienceYears || 0,
    certFile: this.certFile || '', resumeFile: this.resumeFile || '',
    currentRole: this.currentRole || '', targetJob: this.targetJob || '',
    preferredStack: this.preferredStack || '', learningStyle: this.learningStyle || '',
    rejectionReason: this.rejectionReason || '',
    weeklyStudyGoalMin: this.weeklyStudyGoalMin, showOnLeaderboard: this.showOnLeaderboard,
    plan: this.plan || 'free', planBilling: this.planBilling || 'monthly', planUpdatedAt: this.planUpdatedAt,
    xp: this.xp, achievements: this.achievements || [],
    onboarded: this.onboarded, wishlist: this.wishlist,
  };
};
export default mongoose.model('User', userSchema);
