import { z } from 'zod';
export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(8, 'Use at least 8 characters')
    .regex(/[A-Za-z]/, 'Include a letter').regex(/\d/, 'Include a number'),
  role: z.enum(['student', 'instructor']).default('student'),
});
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});
export const googleAuthSchema = z.object({
  credential: z.string().min(10).optional(),
  demoProfile: z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().toLowerCase().email(),
    avatar: z.string().max(400).optional(),
  }).optional(),
}).refine((v) => v.credential || v.demoProfile, 'Provide a Google credential.');
export const onboardingSchema = z.object({
  interests: z.array(z.string().max(40)).max(10),
  goal: z.string().max(60),
});
export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Display name must be at least 2 characters').max(80),
  headline: z.string().trim().max(140).default('Learner'),
  bio: z.string().trim().max(1000).optional(),
  avatar: z.string().trim().max(500).optional(),
  currentRole: z.string().trim().max(80).optional(),
  targetJob: z.string().trim().max(80).optional(),
  preferredStack: z.string().trim().max(120).optional(),
  learningStyle: z.string().trim().max(60).optional(),
  weeklyStudyGoalMin: z.number().int().min(30).max(3000),
  showOnLeaderboard: z.boolean(),
});
export const progressSchema = z.object({
  positionSec: z.number().min(0).max(60 * 60 * 24),
  durationSec: z.number().min(0).max(60 * 60 * 24).default(0),
  deltaSec: z.number().min(0).default(0),
  completed: z.boolean().optional(),
});
export const noteSchema = z.object({
  timestampSec: z.number().min(0).default(0),
  text: z.string().trim().min(1, 'Write something first').max(2000),
});
export const quizSubmitSchema = z.object({
  answers: z.array(z.number().int().min(-1)).min(1),
  tabWarnings: z.number().int().min(0).max(500).default(0),
  cameraActive: z.boolean().default(false),
  micActive: z.boolean().default(false),
});
export const projectSubmitSchema = z.object({
  repoUrl: z.string().trim().url('Enter a valid repository or live project URL (https://...)').max(400),
  liveUrl: z.string().trim().max(400).optional().default(''),
  summary: z.string().trim().min(15, 'Briefly describe what you built (at least 15 characters)').max(2000),
});
export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(1500).default(''),
});
