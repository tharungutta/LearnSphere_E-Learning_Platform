import 'dotenv/config';

const required = ['MONGODB_URI', 'JWT_SECRET'];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`\n[LearnSphere] Missing required env: ${missing.join(', ')}\n` +
    'Copy server/.env.example to server/.env and fill the values.\n');
  process.exit(1);
}
if (process.env.JWT_SECRET.length < 32) {
  console.error('[LearnSphere] JWT_SECRET must be at least 32 characters.');
  process.exit(1);
}

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  allowInMemoryDb: process.env.ALLOW_INMEMORY_DB === 'true',
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  allowedOrigins: (process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',').map((s) => s.trim()).filter(Boolean),
  demoPassword: process.env.SEED_DEMO_PASSWORD || 'Demo@12345',
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  aiProvider: process.env.AI_PROVIDER || 'gemini',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  aiModel: process.env.AI_MODEL || 'gemini-3.5-flash-lite',
  aiTimeoutMs: Number(process.env.AI_REQUEST_TIMEOUT || 20000),
  aiDailyLimit: Number(process.env.AI_DAILY_REQUEST_LIMIT || 50),
  enableAi: process.env.ENABLE_AI_FEATURES !== 'false',
  codeProvider: process.env.CODE_EXECUTION_PROVIDER || 'piston',
  pistonUrl: process.env.PISTON_BASE_URL || 'https://emkc.org/api/v2/piston',
  judge0Url: process.env.JUDGE0_BASE_URL || '',
  judge0Key: process.env.JUDGE0_API_KEY || '',
  enableCodeExec: process.env.ENABLE_CODE_EXECUTION !== 'false',
  timezone: process.env.APP_TIMEZONE || 'Asia/Kolkata',
};
