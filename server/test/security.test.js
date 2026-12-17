import test from 'node:test';
import assert from 'node:assert/strict';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:1/unused';
process.env.JWT_SECRET = 'x'.repeat(40);
process.env.ALLOWED_ORIGINS = 'http://localhost:5173';
const { originGuard, sanitize } = await import('../src/middleware/security.js');

const run = (mw, req) => new Promise((resolve) => mw(req, {}, (err) => resolve(err)));

test('origin guard allows listed origin on POST', async () => {
  assert.equal(await run(originGuard, { method: 'POST', headers: { origin: 'http://localhost:5173' } }), undefined);
});
test('origin guard rejects unknown origin on POST with a helpful message', async () => {
  const err = await run(originGuard, { method: 'POST', headers: { origin: 'http://192.168.1.9:5173' } });
  assert.equal(err.status, 403);
  assert.match(err.message, /ALLOWED_ORIGINS/);
});
test('origin guard ignores safe methods', async () => {
  assert.equal(await run(originGuard, { method: 'GET', headers: { origin: 'http://evil.test' } }), undefined);
});
test('sanitize strips mongo operators', async () => {
  const req = { body: { email: { $gt: '' }, ok: 'yes', nested: { 'a.b': 1, fine: 2 } }, query: {}, params: {} };
  await run(sanitize, req);
  assert.deepEqual(req.body, { ok: 'yes', nested: { fine: 2 }, email: {} });
});
