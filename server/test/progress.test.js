import test from 'node:test';
import assert from 'node:assert/strict';
import { shouldAutoComplete, courseProgressPercent, clampDelta, computeStreak } from '../src/utils/progress.js';
import { registerSchema, progressSchema, googleAuthSchema, profileSchema, quizSubmitSchema, projectSubmitSchema } from '../src/utils/validators.js';

test('auto-completes at 90% watched', () => {
  assert.equal(shouldAutoComplete(90, 100), true);
  assert.equal(shouldAutoComplete(89, 100), false);
  assert.equal(shouldAutoComplete(10, 0), false);
});
test('course progress percent', () => {
  assert.equal(courseProgressPercent(['a'], 4), 25);
  assert.equal(courseProgressPercent([], 0), 0);
  assert.equal(courseProgressPercent(['a', 'b', 'c'], 2), 100);
});
test('clampDelta limits abusive values', () => {
  assert.equal(clampDelta(9999), 30);
  assert.equal(clampDelta(-5), 0);
  assert.equal(clampDelta('abc'), 0);
});
test('streak counts consecutive days ending today or yesterday', () => {
  const today = new Date('2026-12-12T10:00:00Z');
  assert.equal(computeStreak(['2026-12-12', '2026-12-11', '2026-12-10', '2026-12-08'], today), 3);
  assert.equal(computeStreak(['2026-12-11', '2026-12-10'], today), 2);
  assert.equal(computeStreak(['2026-12-01'], today), 0);
});
test('register schema never allows admin and enforces password rules', () => {
  const base = { name: 'Test User', email: 'A@B.com', password: 'abcdef12' };
  assert.equal(registerSchema.safeParse({ ...base, role: 'admin' }).success, false);
  assert.equal(registerSchema.safeParse({ ...base, password: 'short1' }).success, false);
  assert.equal(registerSchema.safeParse({ ...base, password: 'nodigitshere' }).success, false);
  const ok = registerSchema.parse(base);
  assert.equal(ok.email, 'a@b.com'); assert.equal(ok.role, 'student');
});
test('progress schema rejects negative positions', () => {
  assert.equal(progressSchema.safeParse({ positionSec: -1 }).success, false);
  assert.equal(progressSchema.safeParse({ positionSec: 5, durationSec: 10 }).success, true);
});
test('google auth, profile, quiz, and project schemas validate bounds', () => {
  assert.equal(googleAuthSchema.safeParse({}).success, false);
  assert.equal(googleAuthSchema.safeParse({ demoProfile: { name: 'Gutta Tharun', email: 'THARUN@GMAIL.COM' } }).success, true);
  assert.equal(profileSchema.safeParse({ name: 'A', weeklyStudyGoalMin: 360, showOnLeaderboard: true }).success, false);
  assert.equal(profileSchema.safeParse({ name: 'Gutta Tharun', headline: 'Learner', weeklyStudyGoalMin: 360, showOnLeaderboard: true }).success, true);
  assert.equal(quizSubmitSchema.safeParse({ answers: [] }).success, false);
  assert.equal(quizSubmitSchema.safeParse({ answers: [0, 1, 2], tabWarnings: 1, cameraActive: true, micActive: true }).success, true);
  assert.equal(projectSubmitSchema.safeParse({ repoUrl: 'not-a-url', summary: 'too short' }).success, false);
  assert.equal(projectSubmitSchema.safeParse({ repoUrl: 'https://github.com/user/repo', summary: 'Implemented CLI analytics parser with tests.' }).success, true);
});
