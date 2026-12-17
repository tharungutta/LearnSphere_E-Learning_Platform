import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Note from '../models/Note.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_ROOT = path.resolve(__dirname, '../../uploads');

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'can', 'could', 'did', 'do',
  'does', 'for', 'from', 'had', 'has', 'have', 'how', 'i', 'if', 'in', 'into',
  'is', 'it', 'its', 'me', 'my', 'of', 'on', 'or', 'our', 'should', 'so', 'that',
  'the', 'their', 'them', 'then', 'there', 'these', 'they', 'this', 'to', 'us',
  'was', 'we', 'were', 'what', 'when', 'where', 'which', 'who', 'why', 'will',
  'with', 'would', 'you', 'your', 'about', 'tell', 'explain', 'give', 'list',
]);

/* Filo-inspired Damerau-Levenshtein distance for typo-tolerant course & video RAG */
export function damerauLevenshtein(a, b) {
  if (a === b) return 0;
  const la = a.length;
  const lb = b.length;
  if (!la) return lb;
  if (!lb) return la;

  const dp = Array.from({ length: la + 1 }, () => new Array(lb + 1).fill(0));
  for (let i = 0; i <= la; i++) dp[i][0] = i;
  for (let j = 0; j <= lb; j++) dp[0][j] = j;

  for (let i = 1; i <= la; i++) {
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
    }
  }
  return dp[la][lb];
}

function maxTypoDistance(len) {
  if (len <= 3) return 0;
  if (len <= 5) return 1;
  if (len <= 9) return 2;
  return 3;
}

export function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9_+.#-]+/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

function scoreChunk(queryTokens, rawQuery, chunkText, boost = 0) {
  const lowerChunk = chunkText.toLowerCase();
  const chunkTokens = Array.from(new Set(tokenize(chunkText)));
  if (!queryTokens.length || !chunkTokens.length) return boost;

  let hits = 0;
  for (const qt of queryTokens) {
    if (lowerChunk.includes(qt)) {
      hits += 1;
      continue;
    }
    const maxDist = maxTypoDistance(qt.length);
    if (maxDist === 0) continue;
    let best = 0;
    for (const ct of chunkTokens) {
      if (Math.abs(qt.length - ct.length) > maxDist) continue;
      const dist = damerauLevenshtein(qt, ct);
      if (dist <= maxDist) {
        best = Math.max(best, 1 - dist / Math.max(qt.length, ct.length));
      }
    }
    hits += best * 0.85;
  }

  const phraseBonus = rawQuery.length > 5 && lowerChunk.includes(rawQuery.toLowerCase()) ? 0.35 : 0;
  return hits / queryTokens.length + phraseBonus + boost;
}

async function readLocalTextIfCached(url) {
  if (!url || !url.startsWith('/uploads/')) return '';
  try {
    const rel = url.replace(/^\/uploads\//, '');
    const full = path.resolve(UPLOADS_ROOT, rel);
    if (!full.startsWith(UPLOADS_ROOT)) return '';
    if (!/\.(txt|sql|md|java|js|py|c|cpp)$/i.test(full)) return '';
    const txt = await fs.readFile(full, 'utf8');
    return txt.slice(0, 4000);
  } catch {
    return '';
  }
}

export async function retrieveGroundedChunks({ query, userId, courseId = null, lessonId = '', topK = 5 }) {
  const queryTokens = tokenize(query);
  const candidates = [];

  let courses = [];
  if (courseId) {
    const c = await Course.findById(courseId).select('title tagline description outcomes modules').lean();
    if (c) courses = [c];
  } else if (userId) {
    const en = await Enrollment.find({ user: userId }).select('course').limit(8).lean();
    const ids = en.map((e) => e.course);
    if (ids.length) {
      courses = await Course.find({ _id: { $in: ids } }).select('title tagline description outcomes modules').lean();
    }
  }
  if (!courses.length) {
    courses = await Course.find({ status: 'published' }).select('title tagline description outcomes modules').limit(6).lean();
  }

  for (const c of courses) {
    const overview = `${c.title}\n${c.tagline || ''}\n${c.description || ''}\nOutcomes: ${(c.outcomes || []).join('; ')}`;
    candidates.push({
      sourceTitle: c.title,
      lessonTitle: 'Course Overview',
      content: overview.slice(0, 1200),
      boost: 0.05,
    });

    for (const m of c.modules || []) {
      for (const l of m.lessons || []) {
        const isTargetLesson = lessonId && String(l._id) === String(lessonId);
        const lessonBoost = isTargetLesson ? 0.45 : 0;
        const baseText = `Lesson: ${l.title}\n${l.summary || ''}\n${l.transcript || ''}`.trim();
        if (baseText) {
          for (let i = 0; i < baseText.length; i += 900) {
            candidates.push({
              sourceTitle: c.title,
              lessonTitle: l.title,
              content: baseText.slice(i, i + 900),
              boost: lessonBoost,
            });
          }
        }
        // Include locally cached classroom notes/code if available
        for (const att of l.attachments || []) {
          const cached = await readLocalTextIfCached(att.url);
          if (cached) {
            candidates.push({
              sourceTitle: c.title,
              lessonTitle: `${l.title} (${att.title})`,
              content: cached.slice(0, 1000),
              boost: lessonBoost + 0.1,
            });
          }
        }
      }
    }
  }

  if (userId) {
    const userNotes = await Note.find({ user: userId }).sort('-createdAt').limit(15).lean();
    for (const n of userNotes) {
      candidates.push({
        sourceTitle: 'Your Study Notes',
        lessonTitle: `Timestamp ${Math.floor((n.timestampSec || 0) / 60)}m`,
        content: n.text,
        boost: 0.12,
      });
    }
  }

  const ranked = candidates
    .map((c) => ({ ...c, score: scoreChunk(queryTokens, query, c.content, c.boost) }))
    .filter((c) => c.score > 0.12 || (lessonId && c.boost >= 0.45))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((c, idx) => ({ index: idx + 1, ...c }));

  const contextPrompt = ranked
    .map((r) => `[${r.index}] (${r.sourceTitle} — ${r.lessonTitle})\n${r.content}`)
    .join('\n\n');

  return {
    chunks: ranked,
    contextPrompt,
    sources: ranked.map((r) => ({
      index: r.index,
      courseTitle: r.sourceTitle,
      lessonTitle: r.lessonTitle,
      excerpt: r.content.slice(0, 160),
    })),
  };
}
