import mongoose from 'mongoose';
import { env } from './env.js';

let memServer = null;

export async function connectDb() {
  mongoose.set('strictQuery', true);
  try {
    console.log('[LearnSphere] Connecting to MongoDB Atlas...');
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 3000 });
    console.log('[LearnSphere] Connected to MongoDB Atlas');
  } catch (atlasErr) {
    console.warn('[LearnSphere] MongoDB Atlas connection failed (network/IP restriction):', atlasErr.message);
    console.log('[LearnSphere] Activating automatic local in-memory database server fallback...');
    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      memServer = await MongoMemoryServer.create();
      const uri = memServer.getUri();
      await mongoose.connect(uri);
      console.log('[LearnSphere] Local in-memory database online at:', uri);

      // Import seed function dynamically
      const { seedDatabase } = await import('../scripts/seed.js');
      await seedDatabase();
      console.log('[LearnSphere] Seeded demo users and English/Telugu courses into database.');
    } catch (localErr) {
      console.error('[LearnSphere] Local database failed:', localErr);
      process.exit(1);
    }
  }
}
