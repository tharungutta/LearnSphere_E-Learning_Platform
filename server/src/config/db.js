import mongoose from 'mongoose';
import { env } from './env.js';

let memServer = null;
const dbState = { mode: 'disconnected', connected: false, lastError: '' };

export function getDbStatus() {
  const readyState = mongoose.connection.readyState;
  return {
    connected: readyState === 1,
    readyState,
    mode: dbState.mode,
    host: mongoose.connection.host || null,
    name: mongoose.connection.name || null,
    lastError: dbState.lastError || null,
  };
}

export async function connectDb() {
  mongoose.set('strictQuery', true);
  try {
    console.log('[LearnSphere] Connecting to MongoDB...');
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 4000 });
    dbState.mode = 'mongodb';
    dbState.connected = true;
    dbState.lastError = '';
    console.log('[LearnSphere] Connected to MongoDB:', mongoose.connection.host);
  } catch (err) {
    dbState.lastError = err.message;
    console.error('[LearnSphere] MongoDB connection failed:', err.message);

    // Production MUST never fall back silently to ephemeral memory storage
    if (env.isProd || !env.allowInMemoryDb) {
      console.error(
        '[LearnSphere] Refusing silent in-memory fallback. Fix MONGODB_URI / Atlas IP whitelist, ' +
        'or set ALLOW_INMEMORY_DB=true explicitly for temporary local development.'
      );
      process.exit(1);
    }

    console.warn('[LearnSphere] ALLOW_INMEMORY_DB=true (non-production): starting temporary in-memory MongoDB...');
    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      memServer = await MongoMemoryServer.create();
      const uri = memServer.getUri();
      await mongoose.connect(uri);
      dbState.mode = 'in-memory-dev';
      dbState.connected = true;
      console.log('[LearnSphere] Ephemeral development DB online at:', uri);

      const { seedDatabase } = await import('../scripts/seed.js');
      await seedDatabase();
      console.log('[LearnSphere] Seeded sample development courses into ephemeral DB.');
    } catch (localErr) {
      dbState.lastError = localErr.message;
      console.error('[LearnSphere] Ephemeral development DB failed:', localErr);
      process.exit(1);
    }
  }
}
