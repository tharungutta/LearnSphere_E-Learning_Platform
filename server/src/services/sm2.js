export function calculateSm2({ interval = 0, easeFactor = 2.5, repetitions = 0, rating = 'good' }) {
  const qualityMap = { again: 1, hard: 3, good: 4, easy: 5 };
  const q = qualityMap[rating] ?? 4;

  let nextInterval;
  let nextReps;
  let nextEase = easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  if (nextEase < 1.3) nextEase = 1.3;

  if (q < 3) {
    nextReps = 0;
    nextInterval = 1;
  } else {
    nextReps = repetitions + 1;
    if (nextReps === 1) nextInterval = 1;
    else if (nextReps === 2) nextInterval = 6;
    else nextInterval = Math.round(interval * nextEase);
  }

  const nextReviewAt = new Date(Date.now() + nextInterval * 86400000);
  const masteryStatus = nextReps >= 4 ? 'mastered' : nextReps >= 1 ? 'learning' : 'new';

  return {
    interval: nextInterval,
    easeFactor: Number(nextEase.toFixed(2)),
    repetitions: nextReps,
    nextReviewAt,
    masteryStatus,
  };
}
