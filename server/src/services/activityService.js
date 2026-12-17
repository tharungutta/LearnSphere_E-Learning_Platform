import { env } from '../config/env.js';
import { LearningActivityEvent, DailyLearningActivity } from '../models/ActivityModels.js';

export function getPlatformDateKey(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: env.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export async function recordLearningActivity({ userId, activityType, sourceId = '', idempotencyKey, durationSeconds = 0 }) {
  const dateKey = getPlatformDateKey();
  const key = idempotencyKey || `${userId}:${activityType}:${sourceId}:${dateKey}:${Date.now()}`;

  try {
    await LearningActivityEvent.create({
      user: userId,
      activityType,
      sourceId: String(sourceId),
      idempotencyKey: key,
      durationSeconds: Math.max(0, Math.round(durationSeconds)),
      dateKey,
    });
  } catch (err) {
    if (err.code === 11000) return { deduplicated: true, dateKey };
    throw err;
  }

  const inc = {
    activityCount: 1,
    studySeconds: Math.max(0, Math.round(durationSeconds)),
  };
  if (activityType === 'lesson_complete') inc.lessonsCompleted = 1;
  if (activityType === 'quiz_attempt') inc.quizzesCompleted = 1;
  if (activityType === 'challenge_solve') inc.challengesSolved = 1;
  if (activityType === 'flashcard_review') inc.flashcardsReviewed = 1;
  if (activityType === 'sql_exercise') inc.sqlExercisesCompleted = 1;

  await DailyLearningActivity.findOneAndUpdate(
    { user: userId, dateKey },
    { $inc: inc },
    { upsert: true, setDefaultsOnInsert: true }
  );

  return { deduplicated: false, dateKey };
}

export function computeHeatmapStreaks(dateKeys = []) {
  const set = new Set(dateKeys);
  if (!set.size) return { currentStreak: 0, longestStreak: 0 };

  const sorted = [...set].sort();
  let longest = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(`${sorted[i - 1]}T00:00:00Z`);
    const curr = new Date(`${sorted[i]}T00:00:00Z`);
    const diff = Math.round((curr - prev) / 86400000);
    if (diff === 1) {
      run += 1;
      if (run > longest) longest = run;
    } else if (diff > 1) {
      run = 1;
    }
  }

  const today = getPlatformDateKey();
  const yesterday = getPlatformDateKey(new Date(Date.now() - 86400000));
  let current = 0;
  let cursor = set.has(today) ? today : set.has(yesterday) ? yesterday : null;
  while (cursor && set.has(cursor)) {
    current += 1;
    const prevDate = new Date(`${cursor}T00:00:00Z`);
    prevDate.setUTCDate(prevDate.getUTCDate() - 1);
    cursor = prevDate.toISOString().slice(0, 10);
  }
  return { currentStreak: current, longestStreak: longest };
}
