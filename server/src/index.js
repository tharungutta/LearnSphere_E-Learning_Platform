import { env } from './config/env.js';
import { connectDb } from './config/db.js';
import { createApp } from './app.js';
import { syncDriveFolders } from './services/driveSyncService.js';

await connectDb();
syncDriveFolders()
  .then((r) => console.log('[DriveSync] Initial sync:', JSON.stringify(r)))
  .catch((e) => console.warn('[DriveSync] Initial sync skipped:', e.message));
setInterval(() => {
  syncDriveFolders().catch(() => {});
}, 10 * 60 * 1000);

const server = createApp().listen(env.port, () => {
  console.log(`[LearnSphere] API on http://localhost:${env.port}  (trusted origins: ${env.allowedOrigins.join(', ')})`);
});
server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') console.error(`[LearnSphere] Port ${env.port} is busy. Stop the other process or change PORT in server/.env.`);
  else console.error(e);
  process.exit(1);
});
