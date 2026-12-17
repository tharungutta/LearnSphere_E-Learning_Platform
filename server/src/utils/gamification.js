import crypto from 'crypto';
import User from '../models/User.js';
import Certificate from '../models/Certificate.js';
import Notification from '../models/Notification.js';
import QuizAttempt from '../models/QuizAttempt.js';
import ProjectSubmission from '../models/ProjectSubmission.js';

export const ACHIEVEMENT_CATALOG = [
  { key: 'first-lesson', title: 'First Spark', description: 'Complete your first video lesson.', icon: 'sparkles', xp: 25 },
  { key: 'first-note', title: 'Timeline Scribe', description: 'Save your first timestamped lesson note.', icon: 'notebook', xp: 20 },
  { key: 'quiz-ace', title: 'Proctored Scholar', description: 'Pass a 25-question monitored quiz.', icon: 'award', xp: 50 },
  { key: 'project-builder', title: 'Capstone Builder', description: 'Complete an instructor-assigned course project.', icon: 'code', xp: 75 },
  { key: 'course-complete', title: 'Route Finisher', description: 'Complete 100% of a course.', icon: 'trophy', xp: 100 },
  { key: 'verified-scholar', title: 'Verified Graduate', description: 'Earn a QR-verified credential.', icon: 'shield', xp: 75 },
];

export async function unlockAchievement(userId, key) {
  const def = ACHIEVEMENT_CATALOG.find((a) => a.key === key);
  if (!def) return null;
  const user = await User.findById(userId);
  if (!user) return null;
  if (user.achievements.some((a) => a.key === key)) return null;
  user.achievements.push({ key: def.key, title: def.title, description: def.description, icon: def.icon });
  user.xp = (user.xp || 0) + def.xp;
  await user.save();
  await Notification.create({
    user: userId,
    type: 'achievement',
    title: `Achievement unlocked: ${def.title}`,
    body: `${def.description} (+${def.xp} XP)`,
  });
  return def;
}

export async function issueCertificateIfEligible({ user, course, progressPercent }) {
  if (progressPercent < 100) return null;
  const existing = await Certificate.findOne({ user: user._id, course: course._id }).lean();
  if (existing) return existing;

  // Must complete instructor-assigned project
  const projectDone = await ProjectSubmission.findOne({ user: user._id, course: course._id, status: 'approved' }).lean();
  if (!projectDone) return null;

  // Must pass 25-question monitored quiz (if course has quiz)
  const hasQuiz = (course.quiz?.questions?.length || 0) > 0;
  let scorePercent = 100;
  if (hasQuiz) {
    const passed = await QuizAttempt.findOne({ user: user._id, course: course._id, passed: true }).sort({ percent: -1 }).lean();
    if (!passed) return null;
    scorePercent = passed.percent;
  }

  const code = `LS-${crypto.randomBytes(3).toString('hex').toUpperCase()}-${new Date().getFullYear()}`;
  const populated = await course.populate('instructor', 'name');
  const cert = await Certificate.create({
    user: user._id,
    course: course._id,
    code,
    recipientName: user.name,
    courseTitle: course.title,
    instructorName: populated.instructor?.name || 'LearnSphere Faculty',
    scorePercent,
  });
  await Notification.create({
    user: user._id,
    type: 'certificate',
    title: 'Verified Credential Issued',
    body: `You completed lessons, passed the proctored quiz, and finished the project for "${course.title}" (${code}).`,
  });
  await unlockAchievement(user._id, 'verified-scholar');
  return cert.toObject();
}
