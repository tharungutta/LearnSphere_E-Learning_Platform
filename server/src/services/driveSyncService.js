import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Course from '../models/Course.js';
import User from '../models/User.js';
import DriveAsset from '../models/DriveAsset.js';
import { getQuizBank } from '../scripts/quizBank.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const DRIVE_SOURCES = {
  arvind: {
    recCoreJava: '1Es7dfs4wXIXNML5NOJ4F4FHNKYZV5zGz',
    recSQL: '1bAGyhY4eref32ugS_8I2AjCnf4AaPiyR',
    recAdvJava: '1oywYm9SiRxREpMWKT3rXrYPdjCQuai3u',
    notesSQL: '1eNpP9nWHx6HqvCfdhybrglGURtEzNkqv',
    notesAdvJava: '1PjwWL_KLVeMjRQnN_DwYZB79lk8Q9NeW',
    exSQL: '1UIi3Ln6pbxbNiUs55N3awIHq6JFFm2-o',
    exCoreJava: '1woEic-7-E8sDpiPS5who8YkvpGIbqolu',
    exAdvJava: '1kKJ56SShTqZBdmALxLcyvBPF5QLROdGL',
  },
  frontend: {
    root: '1Q3_rcxBGD00PixrzJ4DHYTHjqno1wAbU',
  },
};

function guessMime(filename = '') {
  const ext = filename.split('.').pop()?.toLowerCase() || '';
  const map = {
    txt: 'text/plain; charset=utf-8',
    md: 'text/markdown; charset=utf-8',
    sql: 'text/plain; charset=utf-8',
    java: 'text/plain; charset=utf-8',
    js: 'text/javascript; charset=utf-8',
    html: 'text/html; charset=utf-8',
    css: 'text/css; charset=utf-8',
    xml: 'application/xml; charset=utf-8',
    json: 'application/json; charset=utf-8',
    properties: 'text/plain; charset=utf-8',
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    pdf: 'application/pdf',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  };
  return map[ext] || 'application/octet-stream';
}

function isTextFilename(filename = '') {
  return /\.(txt|md|sql|java|js|html|css|xml|json|properties|csv|yml|yaml)$/i.test(filename);
}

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

async function cacheDriveFile(fileId, subdir, filename, isText = isTextFilename(filename)) {
  try {
    const dbAsset = await DriveAsset.findOne({ fileId }).select('fileId name textContent').lean();
    if (dbAsset) {
      return {
        url: `/api/courses/drive-asset/${fileId}`,
        preview: isText ? (dbAsset.textContent || '').slice(0, 1800) : '',
      };
    }
  } catch {}

  const dir = path.resolve(__dirname, '../../uploads', subdir);
  await fs.mkdir(dir, { recursive: true });
  const safe = filename.replace(/[^a-zA-Z0-9._-]+/g, '-');
  const target = path.join(dir, safe);
  const cachedResult = async () => {
    try {
      const existing = await fs.readFile(target);
      return {
        url: `/uploads/${subdir}/${safe}`,
        preview: isText ? existing.toString('utf8').slice(0, 1800) : '',
      };
    } catch {
      return null;
    }
  };
  try {
    const res = await fetch(`https://drive.google.com/uc?export=download&id=${fileId}`, { redirect: 'follow' });
    if (!res.ok) return await cachedResult();
    const buf = Buffer.from(await res.arrayBuffer());
    const head = buf.slice(0, 32).toString('utf8');
    if (head.startsWith('<!DOCTYPE html') || head.startsWith('<html')) return await cachedResult();
    await fs.writeFile(target, buf).catch(() => {});
    const textContent = isText ? buf.toString('utf8').slice(0, 50000) : '';
    await DriveAsset.findOneAndUpdate(
      { fileId },
      { fileId, name: filename, mimeType: guessMime(filename), data: buf, textContent, size: buf.length },
      { upsert: true }
    ).catch(() => {});
    return {
      url: `/api/courses/drive-asset/${fileId}`,
      preview: isText ? textContent.slice(0, 1800) : '',
    };
  } catch {
    return await cachedResult();
  }
}

async function listDriveFolderTyped(folderId) {
  const res = await fetch(`https://drive.google.com/embeddedfolderview?id=${folderId}#list`);
  if (!res.ok) throw new Error(`Drive HTTP ${res.status}`);
  const html = await res.text();
  const re = /href="https:\/\/drive\.google\.com\/(?:drive\/folders\/|file\/d\/|open\?id=)([a-zA-Z0-9_-]+)[^"]*"[^>]*>[\s\S]*?<div class="flip-entry-title">([^<]+)<\/div>/g;
  const items = [];
  const seen = new Set();
  for (const m of html.matchAll(re)) {
    const id = m[1];
    const title = m[2].replace(/&amp;/g, '&').trim();
    const isFolder = m[0].includes('/drive/folders/');
    if (!seen.has(id)) {
      seen.add(id);
      items.push({ id, title, isFolder });
    }
  }
  return items;
}

async function cacheExampleFolder(folderId, folderTitle, subdir, maxFiles = 10, depth = 0) {
  const files = [];
  try {
    const entries = await listDriveFolderTyped(folderId);
    for (const entry of entries) {
      if (files.length >= maxFiles) break;
      if (/^(target|bin|build|node_modules|\.git|\.settings|\.idea)$/i.test(entry.title)) continue;
      if (entry.isFolder) {
        if (depth < 3) {
          const nested = await cacheExampleFolder(entry.id, `${folderTitle}/${entry.title}`, subdir, maxFiles - files.length, depth + 1);
          files.push(...nested);
        }
      } else if (isTextFilename(entry.title) || /\.(png|jpg|jpeg|pdf)$/i.test(entry.title)) {
        const dl = await cacheDriveFile(entry.id, subdir, `${folderTitle}-${entry.title}`, isTextFilename(entry.title));
        if (dl?.url) {
          files.push({
            title: `${folderTitle} / ${entry.title}`,
            url: dl.url,
            fileType: entry.title.split('.').pop()?.toLowerCase() || 'txt',
            preview: dl.preview || '',
          });
        }
      }
    }
  } catch {}
  return files;
}

function extractDayNumber(title = '') {
  const m = title.match(/(?:day|app|session|part|ex)[-_ ]*0*(\d+)/i);
  if (m) return parseInt(m[1], 10);
  return null;
}

function matchExamplesForLesson(lessonIdx, examplesByDay) {
  const dayNum = lessonIdx + 1;
  if (examplesByDay.has(dayNum)) {
    return examplesByDay.get(dayNum).map((ex) => ({ ...ex, labelPrefix: `Day ${dayNum} Example` }));
  }
  const days = Array.from(examplesByDay.keys()).sort((a, b) => a - b);
  const prevDay = [...days].reverse().find((d) => d < dayNum);
  const nextDay = days.find((d) => d > dayNum);
  const fallback = [];
  if (prevDay !== undefined) {
    fallback.push(...examplesByDay.get(prevDay).map((ex) => ({ ...ex, labelPrefix: `Previous Day (${prevDay}) Example` })));
  }
  if (nextDay !== undefined) {
    fallback.push(...examplesByDay.get(nextDay).map((ex) => ({ ...ex, labelPrefix: `Next Day (${nextDay}) Example` })));
  }
  return fallback;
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
    const [recCore, recSql, recAdv, notesSql, notesAdv, exSql, exCore, exAdv] = await Promise.all([
      listDriveFolder(DRIVE_SOURCES.arvind.recCoreJava),
      listDriveFolder(DRIVE_SOURCES.arvind.recSQL),
      listDriveFolder(DRIVE_SOURCES.arvind.recAdvJava),
      listDriveFolder(DRIVE_SOURCES.arvind.notesSQL),
      listDriveFolder(DRIVE_SOURCES.arvind.notesAdvJava),
      listDriveFolder(DRIVE_SOURCES.arvind.exSQL),
      listDriveFolder(DRIVE_SOURCES.arvind.exCoreJava),
      listDriveFolder(DRIVE_SOURCES.arvind.exAdvJava),
    ]);

    const sortDate = (arr) => [...arr].sort((a, b) => extractDateKey(a.title).localeCompare(extractDateKey(b.title)));
    const coreSorted = sortDate(recCore);
    const sqlSorted = sortDate(recSql);
    const advSorted = sortDate(recAdv);

    // Course-wide Classroom Notes (SQL + Advance Java) cached lifelong in MongoDB
    const cachedSqlNotes = [];
    for (const n of notesSql) {
      const dl = await cacheDriveFile(n.id, 'arvind', `sql-note-${n.title}`, isTextFilename(n.title));
      cachedSqlNotes.push({
        title: `Classroom Note: ${n.title}`,
        url: dl?.url || `https://drive.google.com/file/d/${n.id}/view`,
        fileType: n.title.split('.').pop()?.toLowerCase() || 'txt',
        preview: dl?.preview || '',
      });
    }

    const cachedAdvNotes = [];
    for (const n of notesAdv) {
      const dl = await cacheDriveFile(n.id, 'arvind', `adv-note-${n.title}`, isTextFilename(n.title));
      cachedAdvNotes.push({
        title: `Classroom Note: ${n.title}`,
        url: dl?.url || `https://drive.google.com/file/d/${n.id}/view`,
        fileType: n.title.split('.').pop()?.toLowerCase() || 'txt',
        preview: dl?.preview || '',
      });
    }

    // Classroom Examples indexed by day number (for date/day matching + prev/next fallback)
    const sqlExByDay = new Map();
    for (let i = 0; i < exSql.length; i++) {
      const ex = exSql[i];
      const day = extractDayNumber(ex.title) || (i + 1);
      const dl = await cacheDriveFile(ex.id, 'arvind', `sql-${ex.title}`, isTextFilename(ex.title));
      const item = { title: ex.title, url: dl?.url || `https://drive.google.com/file/d/${ex.id}/view`, fileType: 'sql', preview: dl?.preview || '' };
      if (!sqlExByDay.has(day)) sqlExByDay.set(day, []);
      sqlExByDay.get(day).push(item);
    }

    const exCoreSorted = [...exCore].sort((a, b) => a.title.localeCompare(b.title));
    const coreExByDay = new Map();
    for (let i = 0; i < exCoreSorted.length; i++) {
      const ex = exCoreSorted[i];
      const day = extractDayNumber(ex.title) || (i + 1);
      const files = await cacheExampleFolder(ex.id, ex.title, 'arvind-core', 8);
      const items = files.length
        ? files
        : [{ title: ex.title, url: `https://drive.google.com/drive/folders/${ex.id}`, fileType: 'java', preview: '' }];
      if (!coreExByDay.has(day)) coreExByDay.set(day, []);
      coreExByDay.get(day).push(...items);
    }

    const exAdvSorted = [...exAdv].sort((a, b) => a.title.localeCompare(b.title));
    const advExByDay = new Map();
    for (let i = 0; i < exAdvSorted.length; i++) {
      const ex = exAdvSorted[i];
      const day = extractDayNumber(ex.title) || (i + 1);
      const files = await cacheExampleFolder(ex.id, ex.title, 'arvind-adv', 10);
      const items = files.length
        ? files
        : [{ title: ex.title, url: `https://drive.google.com/drive/folders/${ex.id}`, fileType: 'java', preview: '' }];
      if (!advExByDay.has(day)) advExByDay.set(day, []);
      advExByDay.get(day).push(...items);
    }

    if (coreSorted.length > 0) {
      const existingCore = await Course.findOne({ slug: 'core-java-gutta-tharun-arvind-kumar' }).lean();
      const coreLessons = mergeLessonsPreserveExisting(
        existingCore?.modules?.[0]?.lessons || [],
        coreSorted.map((r, idx) => {
          const matchedEx = matchExamplesForLesson(idx, coreExByDay);
          const attachments = matchedEx.map((ex) => ({
            title: `${ex.labelPrefix}: ${ex.title}`,
            url: ex.url,
            fileType: ex.fileType,
          }));
          const exPreviews = matchedEx.filter((ex) => ex.preview).slice(0, 3)
            .map((ex) => `=== ${ex.labelPrefix}: ${ex.title} ===\n${ex.preview}`).join('\n\n');
          return {
            title: `Lesson ${idx + 1}: ${r.title.replace(/^Core Java Training Session \| CDG-HYD-JFS-059 \| /, '')}`,
            type: 'gdrive',
            source: r.id,
            isFreePreview: idx < 2,
            summary: `Core Java classroom recording (${extractDateKey(r.title)})`,
            transcript: exPreviews || `[Core Java — ${extractDateKey(r.title)}]\n• Drive ID: ${r.id}`,
            attachments,
          };
        })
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
          const matchedEx = matchExamplesForLesson(idx, sqlExByDay);
          const attachments = [
            ...cachedSqlNotes.map((n) => ({ title: n.title, url: n.url, fileType: n.fileType })),
            ...matchedEx.map((ex) => ({ title: `${ex.labelPrefix}: ${ex.title}`, url: ex.url, fileType: ex.fileType })),
          ];
          const exPreviews = matchedEx.filter((ex) => ex.preview).map((ex) => `=== ${ex.labelPrefix}: ${ex.title} ===\n${ex.preview}`).join('\n\n');
          const notePreviews = cachedSqlNotes.filter((n) => n.preview).slice(0, 2).map((n) => `=== ${n.title} ===\n${n.preview}`).join('\n\n');
          return {
            title: `Lesson ${idx + 1}: ${r.title.replace(/^SQL Training Session \| CDG-HYD-JFS-059 \| /, '')}`,
            type: 'gdrive',
            source: r.id,
            isFreePreview: idx < 2,
            summary: `SQL classroom recording (${extractDateKey(r.title)})`,
            transcript: [exPreviews, notePreviews].filter(Boolean).join('\n\n') || `[SQL — ${extractDateKey(r.title)}]`,
            attachments,
          };
        })
      );
      await Course.updateOne(
        { slug: 'sql-mastery-gutta-tharun-arvind-kumar' },
        {
          $set: {
            lessonCount: sqlLessons.length,
            youtubeViews: `${sqlLessons.length} Recordings • ${cachedSqlNotes.length} Notes • ${exSql.length} SQL Files`,
            resources: cachedSqlNotes.map((n) => ({ title: n.title, url: n.url, fileType: n.fileType })),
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
        advSorted.map((r, idx) => {
          const matchedEx = matchExamplesForLesson(idx, advExByDay);
          const attachments = [
            ...cachedAdvNotes.map((n) => ({ title: n.title, url: n.url, fileType: n.fileType })),
            ...matchedEx.map((ex) => ({ title: `${ex.labelPrefix}: ${ex.title}`, url: ex.url, fileType: ex.fileType })),
          ];
          const exPreviews = matchedEx.filter((ex) => ex.preview).slice(0, 3).map((ex) => `=== ${ex.labelPrefix}: ${ex.title} ===\n${ex.preview}`).join('\n\n');
          const notePreviews = cachedAdvNotes.filter((n) => n.preview).slice(0, 2).map((n) => `=== ${n.title} ===\n${n.preview}`).join('\n\n');
          return {
            title: `Lesson ${idx + 1}: ${r.title.replace(/^Advanced Java Training Session \| CDG-HYD-JFS-059 \| /, '')}`,
            type: 'gdrive',
            source: r.id,
            isFreePreview: true,
            summary: `Advance Java classroom recording (${extractDateKey(r.title)})`,
            transcript: [exPreviews, notePreviews].filter(Boolean).join('\n\n') || `[Advance Java — ${extractDateKey(r.title)}]\n• Drive ID: ${r.id}`,
            attachments,
          };
        })
      );
      await Course.updateOne(
        { slug: 'advance-java-gutta-tharun-arvind-kumar' },
        {
          $set: {
            lessonCount: advLessons.length,
            youtubeViews: `${advLessons.length} Recordings • ${cachedAdvNotes.length} Notes • ${exAdvSorted.length} Examples`,
            resources: cachedAdvNotes.map((n) => ({ title: n.title, url: n.url, fileType: n.fileType })),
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
