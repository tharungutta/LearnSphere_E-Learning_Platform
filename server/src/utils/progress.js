// Pure helpers — unit tested without a database.
export const COMPLETE_THRESHOLD = 0.9;

export function shouldAutoComplete(positionSec, durationSec) {
  if (!durationSec || durationSec <= 0) return false;
  return positionSec / durationSec >= COMPLETE_THRESHOLD;
}

export function courseProgressPercent(completedLessonIds, totalLessons) {
  if (!totalLessons) return 0;
  return Math.min(100, Math.round((completedLessonIds.length / totalLessons) * 100));
}

export function clampDelta(deltaSec, max = 30) {
  const n = Number(deltaSec);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(Math.floor(n), max);
}

// days: array of 'YYYY-MM-DD' strings with activity. Returns current streak ending today or yesterday.
export function computeStreak(days, today = new Date()) {
  const set = new Set(days);
  const fmt = (d) => d.toISOString().slice(0, 10);
  const cursor = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  if (!set.has(fmt(cursor))) cursor.setUTCDate(cursor.getUTCDate() - 1);
  let streak = 0;
  while (set.has(fmt(cursor))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

export const dayKey = (d = new Date()) => d.toISOString().slice(0, 10);
