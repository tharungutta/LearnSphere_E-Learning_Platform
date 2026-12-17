// Runs only when TEST_MONGODB_URI points at a disposable database.
import test from 'node:test';
import assert from 'node:assert/strict';

const uri = process.env.TEST_MONGODB_URI;
if (!uri) {
  test('api integration (skipped: set TEST_MONGODB_URI to run)', { skip: true }, () => {});
} else {
  process.env.MONGODB_URI = uri;
  process.env.JWT_SECRET = 'y'.repeat(40);
  const mongoose = (await import('mongoose')).default;
  const { createApp } = await import('../src/app.js');
  const Course = (await import('../src/models/Course.js')).default;
  const User = (await import('../src/models/User.js')).default;
  await mongoose.connect(uri);
  await mongoose.connection.dropDatabase();
  const server = createApp().listen(0);
  const base = `http://127.0.0.1:${server.address().port}/api`;
  let cookie = '';
  const call = async (path, method = 'GET', body) => {
    const res = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', cookie }, body: body && JSON.stringify(body) });
    const set = res.headers.get('set-cookie'); if (set) cookie = set.split(';')[0];
    return { status: res.status, json: await res.json() };
  };
  const ins = await User.create({ name: 'Ins', email: 'i@x.com', password: 'Passw0rd!', role: 'instructor' });
  const course = await new Course({ title: 'T', slug: 't', description: 'd', category: 'Backend', instructor: ins._id, status: 'published',
    modules: [{ title: 'm', lessons: [{ title: 'l1', type: 'youtube', source: 'abc', durationSec: 100 }, { title: 'l2', type: 'youtube', source: 'def', durationSec: 100 }] }] }).save();
  const [l1] = course.modules[0].lessons;

  test('register, login-protected learn, enroll, progress persist', async () => {
    assert.equal((await call('/auth/register', 'POST', { name: 'Stu', email: 's@x.com', password: 'Passw0rd!', role: 'admin' })).status, 422);
    assert.equal((await call('/auth/register', 'POST', { name: 'Stu', email: 's@x.com', password: 'Passw0rd!' })).status, 201);
    assert.equal((await call('/learn/t')).status, 403);               // not enrolled
    assert.equal((await call(`/courses/${course._id}/enroll`, 'POST')).status, 201);
    const put = await call(`/learn/${course._id}/lessons/${l1._id}/progress`, 'PUT', { positionSec: 95, durationSec: 100, deltaSec: 10 });
    assert.equal(put.json.completed, true); assert.equal(put.json.progressPercent, 50);
    const learn = await call('/learn/t');
    assert.equal(learn.json.progress[String(l1._id)].positionSec, 95);
  });
  test('anonymous cannot hit protected routes', async () => {
    cookie = '';
    assert.equal((await call('/me/dashboard')).status, 401);
  });
  test('cleanup', async () => { server.close(); await mongoose.disconnect(); });
}
