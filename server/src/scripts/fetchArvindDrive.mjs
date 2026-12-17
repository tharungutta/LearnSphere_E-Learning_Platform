import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.resolve(__dirname, '../../uploads/arvind');
await fs.mkdir(uploadsDir, { recursive: true });

async function listFolder(id) {
  const res = await fetch(`https://drive.google.com/embeddedfolderview?id=${id}#list`);
  const html = await res.text();
  const re = /href="https:\/\/drive\.google\.com\/(?:drive\/folders\/|file\/d\/|open\?id=)([a-zA-Z0-9_-]+)[^"]*"[^>]*>[\s\S]*?<div class="flip-entry-title">([^<]+)<\/div>/g;
  const items = [];
  const seen = new Set();
  for (const m of html.matchAll(re)) {
    const fileId = m[1];
    const title = m[2].replace(/&amp;/g, '&').trim();
    if (!seen.has(fileId)) {
      seen.add(fileId);
      items.push({ id: fileId, title });
    }
  }
  return items;
}

async function downloadText(id, safeFilename) {
  try {
    const res = await fetch(`https://drive.google.com/uc?export=download&id=${id}`, { redirect: 'follow' });
    if (!res.ok) return null;
    const text = await res.text();
    if (text.startsWith('<!DOCTYPE html')) return null;
    await fs.writeFile(path.join(uploadsDir, safeFilename), text, 'utf8');
    return { url: `/uploads/arvind/${safeFilename}`, preview: text.slice(0, 1200) };
  } catch {
    return null;
  }
}

const recCoreJava = await listFolder('1Es7dfs4wXIXNML5NOJ4F4FHNKYZV5zGz');
const recSQL = await listFolder('1bAGyhY4eref32ugS_8I2AjCnf4AaPiyR');
const recAdvJava = await listFolder('1oywYm9SiRxREpMWKT3rXrYPdjCQuai3u');
const notesSQL = await listFolder('1eNpP9nWHx6HqvCfdhybrglGURtEzNkqv');
const exSQL = await listFolder('1UIi3Ln6pbxbNiUs55N3awIHq6JFFm2-o');
const exCoreJava = await listFolder('1woEic-7-E8sDpiPS5who8YkvpGIbqolu');

const cachedSqlNotes = [];
for (const n of notesSQL) {
  const safe = n.title.replace(/[^a-zA-Z0-9._-]+/g, '-');
  const dl = await downloadText(n.id, `note-${safe}`);
  cachedSqlNotes.push({ ...n, localUrl: dl?.url || `https://drive.google.com/file/d/${n.id}/view`, preview: dl?.preview || '' });
}

const cachedSqlEx = [];
for (const ex of exSQL) {
  const safe = ex.title.replace(/[^a-zA-Z0-9._-]+/g, '-');
  const dl = await downloadText(ex.id, `sql-${safe}`);
  cachedSqlEx.push({ ...ex, localUrl: dl?.url || `https://drive.google.com/file/d/${ex.id}/view`, preview: dl?.preview || '' });
}

const manifest = {
  fetchedAt: new Date().toISOString(),
  recCoreJava: recCoreJava.sort((a, b) => a.title.localeCompare(b.title)),
  recSQL: recSQL.sort((a, b) => a.title.localeCompare(b.title)),
  recAdvJava: recAdvJava.sort((a, b) => a.title.localeCompare(b.title)),
  notesSQL: cachedSqlNotes,
  exSQL: cachedSqlEx,
  exCoreJava: exCoreJava.sort((a, b) => a.title.localeCompare(b.title)),
};

await fs.writeFile(path.join(__dirname, 'arvindDriveData.json'), JSON.stringify(manifest, null, 2), 'utf8');
console.log(JSON.stringify({
  recCoreJava: manifest.recCoreJava.length,
  recSQL: manifest.recSQL.length,
  recAdvJava: manifest.recAdvJava.length,
  notesSQL: manifest.notesSQL.length,
  exSQL: manifest.exSQL.length,
  exCoreJava: manifest.exCoreJava.length,
  cachedFiles: manifest.notesSQL.filter((x) => x.localUrl.startsWith('/uploads/')).length + manifest.exSQL.filter((x) => x.localUrl.startsWith('/uploads/')).length,
}));
