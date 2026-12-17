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

test('non-free subscription activation is rejected with 402', async () => {
  const { default: meRouter } = await import('../src/routes/me.js');
  const layer = meRouter.stack.find((l) => l.route?.path === '/subscription' && l.route?.methods?.post);
  assert.ok(layer, 'POST /subscription route must exist');
  const handler = layer.route.stack[layer.route.stack.length - 1].handle;
  let capturedErr = null;
  await new Promise((resolve) => {
    handler(
      { body: { plan: 'pro' }, user: { _id: '507f1f77bcf86cd799439011', xp: 100 } },
      { json: () => resolve() },
      (err) => { capturedErr = err; resolve(); }
    );
  });
  assert.equal(capturedErr?.status, 402);
});

test('progress update rejects invalid ObjectId lessonId before DB access', async () => {
  const { default: progressRouter } = await import('../src/routes/progress.js');
  const layer = progressRouter.stack.find((l) => l.route?.path === '/lessons/:lessonId' && l.route?.methods?.put);
  assert.ok(layer, 'PUT /lessons/:lessonId route must exist');
  const handler = layer.route.stack[layer.route.stack.length - 1].handle;
  let capturedErr = null;
  await new Promise((resolve) => {
    handler(
      { params: { lessonId: 'not-an-id' }, body: { positionSeconds: 10 }, user: { _id: '507f1f77bcf86cd799439011' } },
      { json: () => resolve() },
      (err) => { capturedErr = err; resolve(); }
    );
  });
  assert.equal(capturedErr?.status, 400);
});

test('DSA activity verify endpoint rejects missing sourceCode or language', async () => {
  const { default: activityRouter } = await import('../src/routes/activity.js');
  const layer = activityRouter.stack.find((l) => l.route?.path === '/dsa-solve' && l.route?.methods?.post);
  assert.ok(layer, 'POST /dsa-solve route must exist');
  const handler = layer.route.stack[layer.route.stack.length - 1].handle;
  let capturedErr = null;
  await new Promise((resolve) => {
    handler(
      { body: { problemId: 'two-sum' }, user: { _id: '507f1f77bcf86cd799439011' } },
      { json: () => resolve() },
      (err) => { capturedErr = err; resolve(); }
    );
  });
  assert.equal(capturedErr?.status, 400);
});

test('private uploads static route returns 403 and execution service labels OpenJDK 22 honestly', async () => {
  const { createApp } = await import('../src/app.js');
  const { SUPPORTED_LANGUAGES } = await import('../src/services/executionService.js');
  const javaLang = SUPPORTED_LANGUAGES.find((l) => l.id === 'java');
  assert.match(javaLang.label, /OpenJDK 22/);

  const app = createApp();
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  try {
    const privStatic = await fetch(`http://127.0.0.1:${port}/uploads/private/certs/test.pdf`);
    assert.equal(privStatic.status, 403);
    const privApi = await fetch(`http://127.0.0.1:${port}/api/files/private/certs/test.pdf`);
    assert.equal(privApi.status, 401);
  } finally {
    server.close();
  }
});
