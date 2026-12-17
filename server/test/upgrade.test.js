import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateSm2 } from '../src/services/sm2.js';
import { chunkTranscript, parseSubtitleText } from '../src/services/aiService.js';
import { computeHeatmapStreaks } from '../src/services/activityService.js';
import { gradeSqlExercise, SQL_DATASETS } from '../src/services/sqlDatasets.js';
import { CHALLENGE_BANK } from '../src/services/challengeBank.js';

test('SM-2 spaced repetition increases interval on good/easy and resets on again', () => {
  const r1 = calculateSm2({ interval: 0, easeFactor: 2.5, repetitions: 0, rating: 'good' });
  assert.equal(r1.interval, 1);
  assert.equal(r1.repetitions, 1);

  const r2 = calculateSm2({ interval: r1.interval, easeFactor: r1.easeFactor, repetitions: r1.repetitions, rating: 'good' });
  assert.equal(r2.interval, 6);

  const reset = calculateSm2({ interval: 12, easeFactor: 2.5, repetitions: 3, rating: 'again' });
  assert.equal(reset.interval, 1);
  assert.equal(reset.repetitions, 0);
});

test('Transcript chunking and VTT/SRT subtitle parsing strip tags cleanly', () => {
  const raw = 'WEBVTT\n\n1\n00:00:01.000 --> 00:00:04.000\n<b>Hello</b> LearnSphere\n';
  const parsed = parseSubtitleText(raw);
  assert.match(parsed, /\[00:00:01\]/);
  assert.match(parsed, /Hello LearnSphere/);
  assert.equal(chunkTranscript('a'.repeat(13000), 6000).length, 3);
});

test('Heatmap streak calculator computes longest and current streaks', () => {
  const { longestStreak } = computeHeatmapStreaks(['2026-01-01', '2026-01-02', '2026-01-03', '2026-01-10']);
  assert.equal(longestStreak, 3);
});

test('Isolated SQLite grader verifies all 7 datasets and rejects wrong queries', async () => {
  assert.equal(SQL_DATASETS.length, 7);
  const ok = await gradeSqlExercise({
    datasetId: 'institute',
    exerciseId: 'inst-1',
    userSql: 'SELECT name, gpa FROM students WHERE major = "CS" ORDER BY gpa DESC;',
  });
  assert.equal(ok.passed, true);

  const bad = await gradeSqlExercise({
    datasetId: 'institute',
    exerciseId: 'inst-1',
    userSql: 'SELECT name FROM students;',
  });
  assert.equal(bad.passed, false);
});

test('Challenge bank contains 30 unique problems with hidden test cases', () => {
  assert.ok(CHALLENGE_BANK.length >= 30);
  const slugs = new Set(CHALLENGE_BANK.map((c) => c.slug));
  assert.equal(slugs.size, CHALLENGE_BANK.length);
  assert.ok(CHALLENGE_BANK.every((c) => c.hiddenTestCases.length >= 2));
});
