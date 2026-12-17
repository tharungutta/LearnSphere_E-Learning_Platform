import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Course from '../models/Course.js';
import User from '../models/User.js';
import { getQuizBank } from '../scripts/quizBank.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const DRIVE_SOURCES = {
  arvind: {
    recCoreJava: '1Es7dfs4wXIXNML5NOJ4F4FHNKYZV5zGz',
    recSQL: '1bAGyhY4eref32ugS_8I2AjCnf4AaPiyR',
    recAdvJava: '1oywYm9SiRxREpMWKT3rXrYPdjCQuai3u',
    notesSQL: '1eNpP9nWHx6HqvCfdhybrglGURtEzNkqv',
    exSQL: '1UIi3Ln6pbxbNiUs55N3awIHq6JFFm2-o',
    exCoreJava: '1woEic-7-E8sDpiPS5who8YkvpGIbqolu',
  },
  frontend: {
    root: '1Q3_rcxBGD00PixrzJ4DHYTHjqno1wAbU',
  },
};

export async function listDriveFolder(folderId) {
  const res = await fetch(`https://drive.google.com/embeddedfolderview?id=${folderId}#list`);
  if (!res.ok) throw new Error(`Drive HTTP ${res.status}`);
  const html = await res.text();
  const re = /href="https:\/\/drive\.google\.com\/(?:drive\/folders\/|file\/d\/|open\?id=)([a-zA-Z0-9_-]+)[^"]*"[^>]*>[\s\S]*?<div class="flip-entry-title">([^<]+)<\/div>/g;
  const items = [];
  const seen = new Set();
  for (const m of html.matchAll(re)) {
    const id = m[1];
    const title = m[2].replace(/&amp;/g, '&').trim();
    if (!seen.has(id)) {
      seen.add(id);
      items.push({ id, title });
    }
  }
  return items;
}

function extractDateKey(title) {
  // Matches (2026-11-17 16:07 ...) or 2026/10/23 14:08
  const dash = title.match(/(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2})/);
  if (dash) return dash[1];
  const slash = title.match(/(\d{4}\/\d{2}\/\d{2}\s+\d{2}:\d{2})/);
  if (slash) return slash[1].replace(/\//g, '-');
  return title;
}

async function cacheDriveFile(fileId, subdir, filename, isText = true) {
  const dir = path.resolve(__dirname, '../../uploads', subdir);
  await fs.mkdir(dir, { recursive: true });
  const safe = filename.replace(/[^a-zA-Z0-9._-]+/g, '-');
  const target = path.join(dir, safe);
  const cachedResult = async () => {
    try {
      const existing = await fs.readFile(target);
      return {
        url: `/uploads/${subdir}/${safe}`,
        preview: isText ? existing.toString('utf8').slice(0, 1200) : '',
      };
    } catch {
      return null;
    }
  };
  const alreadyCached = await cachedResult();
  if (alreadyCached) return alreadyCached;
  try {
    const res = await fetch(`https://drive.google.com/uc?export=download&id=${fileId}`, { redirect: 'follow' });
    if (!res.ok) return await cachedResult();
    const buf = Buffer.from(await res.arrayBuffer());
    const head = buf.slice(0, 32).toString('utf8');
    if (head.startsWith('<!DOCTYPE html') || head.startsWith('<html')) return await cachedResult();
    await fs.writeFile(target, buf);
    return {
      url: `/uploads/${subdir}/${safe}`,
      preview: isText ? buf.toString('utf8').slice(0, 1200) : '',
    };
  } catch {
    return await cachedResult();
  }
}

let lastSyncAt = 0;
let inFlightSync = null;

export async function syncDriveFoldersIfStale(maxAgeMs = 10 * 60 * 1000) {
  if (Date.now() - lastSyncAt < maxAgeMs) return { skipped: true };
  if (!inFlightSync) {
    inFlightSync = syncDriveFolders()
      .then((res) => { lastSyncAt = Date.now(); return res; })
      .finally(() => { inFlightSync = null; });
  }
  return inFlightSync;
}

function mergeLessonsPreserveExisting(existing = [], incoming = []) {
  const bySource = new Map();
  for (const les of existing) {
    if (les?.source) bySource.set(String(les.source), les);
  }
  const merged = [...existing];
  for (const les of incoming) {
    if (les?.source && bySource.has(String(les.source))) {
      const idx = merged.findIndex((x) => String(x?.source) === String(les.source));
      if (idx >= 0) {
        merged[idx] = {
          ...merged[idx],
          ...les,
          attachments: les.attachments?.length ? les.attachments : (merged[idx].attachments || []),
        };
      }
    } else {
      merged.push(les);
    }
  }
  return merged.map((les, idx) => ({
    ...les,
    title: les.title?.replace(/^Lesson \d+:\s*/, '') ? `Lesson ${idx + 1}: ${les.title.replace(/^Lesson \d+:\s*/, '')}` : `Lesson ${idx + 1}`,
  }));
}

export async function syncDriveFolders() {
  const instructor =
    (await User.findOne({ email: 'tharun.instructor@learnsphere.demo' })) ||
    (await User.findOne({ role: 'instructor' }));
  if (!instructor) return { synced: false, reason: 'No instructor found' };

  const summary = { syncedAt: new Date().toISOString(), updated: [] };

  // 1. Sync Folder 2: Frontend Web Development (date-wise videos + HTML/CSS/JS notes)
  try {
    const allItems = await listDriveFolder(DRIVE_SOURCES.frontend.root);
    const noteItems = allItems.filter((x) => /\.(docx?|pdf|txt|md)$/i.test(x.title));
    const videoItems = allItems
      .filter((x) => !/\.(docx?|pdf|txt|md)$/i.test(x.title))
      .sort((a, b) => extractDateKey(a.title).localeCompare(extractDateKey(b.title)));

    const cachedNotes = [];
    for (const n of noteItems) {
      const dl = await cacheDriveFile(n.id, 'frontend', n.title, /\.(txt|md)$/i.test(n.title));
      cachedNotes.push({
        title: `Note: ${n.title}`,
        url: dl?.url || `https://drive.google.com/file/d/${n.id}/view`,
        driveUrl: `https://drive.google.com/file/d/${n.id}/view`,
        fileType: n.title.split('.').pop()?.toLowerCase() || 'docx',
      });
    }

    if (videoItems.length > 0) {
      const existingCourse = await Course.findOne({ slug: 'frontend-web-development-gutta-tharun' }).lean();
      const existingLessons = existingCourse?.modules?.[0]?.lessons || [];
      const incomingLessons = videoItems.map((v, idx) => {
        const dt = extractDateKey(v.title);
        return {
          title: `Lesson ${idx + 1}: Frontend Session (${dt})`,
          type: 'gdrive',
          source: v.id,
          isFreePreview: idx < 2,
          summary: `Recorded frontend class (${v.title}) • Date: ${dt}`,
          transcript: `[Frontend Web Development — ${dt}]\n• Recording: ${v.title}\n• Attached Class Notes: ${cachedNotes.map((n) => n.title).join(', ')}\n• Original Drive ID: ${v.id}`,
          attachments: cachedNotes.map((n) => ({ title: n.title, url: n.url, fileType: n.fileType })),
        };
      });
      const lessons = mergeLessonsPreserveExisting(existingLessons, incomingLessons);

      await Course.findOneAndUpdate(
        { slug: 'frontend-web-development-gutta-tharun' },
        {
          $set: {
            title: 'Frontend Web Development (Gutta Tharun)',
            slug: 'frontend-web-development-gutta-tharun',
            language: 'JavaScript',
            spokenLanguage: 'English',
            creatorChannel: 'Gutta Tharun > Frontend Cohort',
            youtubeViews: `${lessons.length} Date-Wise Recordings • ${cachedNotes.length} Notes`,
            bestseller: true,
            category: 'Web Development',
            level: 'beginner',
            price: 0,
            originalPrice: 1999,
            thumbnail: '/posters/frontend-poster.svg',
            instructor: instructor._id,
            status: 'published',
            tagline: 'Date-wise HTML, CSS & JavaScript class recordings with downloadable HTML, CSS & JS notes.',
            description: 'Complete Frontend Web Development recordings sorted chronologically by class date, paired with downloadable HTML, CSS, and JavaScript classroom notes.',
            outcomes: ['Master HTML5 semantics & forms', 'Build responsive CSS layouts', 'Write interactive JavaScript DOM & async code'],
            requirements: ['None'],
            project: {
              title: 'Responsive Frontend Portfolio & App',
              brief: 'Build a multi-section responsive HTML, CSS & JavaScript web application.',
              deliverables: ['HTML/CSS/JS source files', 'GitHub repo link'],
            },
            modules: [{ title: 'Frontend Sessions (Date-Wise)', lessons }],
            quiz: {
              title: 'JavaScript 25-Question Proctored Assessment',
              passingPercent: 70,
              durationMin: 30,
              questions: getQuizBank('JavaScript'),
            },
          },
        },
        { upsert: true, returnDocument: 'after' }
      );
      summary.updated.push(`frontend:${lessons.length}`);
    }
  } catch (err) {
    summary.frontendError = err.message;
  }

  // 2. Sync Folder 1: Arvind Kumar Core Java, SQL & Advance Java (latest uploads)
  try {
    const [recCore, recSql, recAdv, notesSql, exSql, exCore] = await Promise.all([
      listDriveFolder(DRIVE_SOURCES.arvind.recCoreJava),
      listDriveFolder(DRIVE_SOURCES.arvind.recSQL),
      listDriveFolder(DRIVE_SOURCES.arvind.recAdvJava),
      listDriveFolder(DRIVE_SOURCES.arvind.notesSQL),
      listDriveFolder(DRIVE_SOURCES.arvind.exSQL),
      listDriveFolder(DRIVE_SOURCES.arvind.exCoreJava),
    ]);

    const sortDate = (arr) => [...arr].sort((a, b) => extractDateKey(a.title).localeCompare(extractDateKey(b.title)));
    const coreSorted = sortDate(recCore);
    const sqlSorted = sortDate(recSql);
    const advSorted = sortDate(recAdv);
    const exCoreSorted = [...exCore].sort((a, b) => a.title.localeCompare(b.title));

    const cachedNotes = [];
    for (const n of notesSql) {
      const dl = await cacheDriveFile(n.id, 'arvind', `note-${n.title}`, true);
      cachedNotes.push({ ...n, url: dl?.url || `https://drive.google.com/file/d/${n.id}/view`, preview: dl?.preview || '' });
    }
    const cachedEx = [];
    for (const ex of exSql) {
      const dl = await cacheDriveFile(ex.id, 'arvind', `sql-${ex.title}`, true);
      cachedEx.push({ ...ex, url: dl?.url || `https://drive.google.com/file/d/${ex.id}/view`, preview: dl?.preview || '' });
    }

    if (coreSorted.length > 0) {
      const existingCore = await Course.findOne({ slug: 'core-java-gutta-tharun-arvind-kumar' }).lean();
      const coreLessons = mergeLessonsPreserveExisting(
        existingCore?.modules?.[0]?.lessons || [],
        coreSorted.map((r, idx) => ({
          title: `Lesson ${idx + 1}: ${r.title.replace(/^Core Java Training Session \| CDG-HYD-JFS-059 \| /, '')}`,
          type: 'gdrive',
          source: r.id,
          isFreePreview: idx < 2,
          summary: `Core Java classroom recording (${extractDateKey(r.title)})`,
          transcript: `[Core Java — ${extractDateKey(r.title)}]\n• Drive ID: ${r.id}`,
          attachments: exCoreSorted[idx]
            ? [{ title: `Classroom Example: ${exCoreSorted[idx].title}`, url: `https://drive.google.com/drive/folders/${exCoreSorted[idx].id}`, fileType: 'java' }]
            : [],
        }))
      );
      await Course.updateOne(
        { slug: 'core-java-gutta-tharun-arvind-kumar' },
        {
          $set: {
            lessonCount: coreLessons.length,
            youtubeViews: `${coreLessons.length} Recordings • ${exCoreSorted.length} Examples`,
            modules: [{ title: 'Core Java — Gutta Tharun > Arvind Kumar', lessons: coreLessons }],
          },
        }
      );
      summary.updated.push(`core-java:${coreLessons.length}`);
    }

    if (sqlSorted.length > 0) {
      const existingSql = await Course.findOne({ slug: 'sql-mastery-gutta-tharun-arvind-kumar' }).lean();
      const sqlLessons = mergeLessonsPreserveExisting(
        existingSql?.modules?.[0]?.lessons || [],
        sqlSorted.map((r, idx) => {
          const note = cachedNotes[idx];
          const ex = cachedEx[idx];
          const attachments = [];
          if (note) attachments.push({ title: `Note: ${note.title}`, url: note.url, fileType: 'txt' });
          if (ex) attachments.push({ title: `SQL Code: ${ex.title}`, url: ex.url, fileType: 'sql' });
          return {
            title: `Lesson ${idx + 1}: ${r.title.replace(/^SQL Training Session \| CDG-HYD-JFS-059 \| /, '')}`,
            type: 'gdrive',
            source: r.id,
            isFreePreview: idx < 2,
            summary: `SQL classroom recording (${extractDateKey(r.title)})`,
            transcript: `${note?.preview ? `=== CLASSROOM NOTE (${note.title}) ===\n${note.preview}\n\n` : ''}${ex?.preview ? `=== CLASSROOM SQL CODE (${ex.title}) ===\n${ex.preview}` : `[SQL — ${extractDateKey(r.title)}]`}`,
            attachments,
          };
        })
      );
      await Course.updateOne(
        { slug: 'sql-mastery-gutta-tharun-arvind-kumar' },
        {
          $set: {
            lessonCount: sqlLessons.length,
            youtubeViews: `${sqlLessons.length} Recordings • ${cachedNotes.length} Notes • ${cachedEx.length} SQL Files`,
            modules: [{ title: 'SQL — Gutta Tharun > Arvind Kumar', lessons: sqlLessons }],
          },
        }
      );
      summary.updated.push(`sql:${sqlLessons.length}`);
    }

    if (advSorted.length > 0) {
      const existingAdv = await Course.findOne({ slug: 'advance-java-gutta-tharun-arvind-kumar' }).lean();
      const advLessons = mergeLessonsPreserveExisting(
        existingAdv?.modules?.[0]?.lessons || [],
        advSorted.map((r, idx) => ({
          title: `Lesson ${idx + 1}: ${r.title.replace(/^Advanced Java Training Session \| CDG-HYD-JFS-059 \| /, '')}`,
          type: 'gdrive',
          source: r.id,
          isFreePreview: true,
          summary: `Advance Java classroom recording (${extractDateKey(r.title)})`,
          transcript: `[Advance Java — ${extractDateKey(r.title)}]\n• Drive ID: ${r.id}`,
        }))
      );
      await Course.updateOne(
        { slug: 'advance-java-gutta-tharun-arvind-kumar' },
        {
          $set: {
            lessonCount: advLessons.length,
            youtubeViews: `${advLessons.length} Recordings • Auto-Synced`,
            modules: [{ title: 'Advance Java — Gutta Tharun > Arvind Kumar', lessons: advLessons }],
          },
        }
      );
      summary.updated.push(`adv-java:${advLessons.length}`);
    }
  } catch (err) {
    summary.arvindError = err.message;
  }

  return summary;
}
