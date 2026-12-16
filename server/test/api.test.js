// Runs against a real MongoDB. Set TEST_MONGODB_URI to use something other than a local server.
// The test database is dropped before and after the run.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';

const uri = process.env.TEST_MONGODB_URI ?? 'mongodb://127.0.0.1:27017/finance-tracker-test';
const app = createApp({ jwtSecret: 'x'.repeat(40), jwtExpiresIn: '1h', clientOrigins: ['http://localhost:5173'] });
const api = request(app);
const expense = { type: 'expense', category: 'Food', amount: 249.5, date: '2026-12-01', note: 'Lunch' };
let alice;
let bob;

const register = async (email) =>
  (await api.post('/api/auth/register').send({ name: 'Test User', email, password: 'password123' }).expect(201)).body;
const as = (user) => ({ Authorization: `Bearer ${user.token}` });

before(async () => {
  assert.ok(new URL(uri).pathname.endsWith('-test'), 'test database name must end in -test');
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  await mongoose.connection.dropDatabase();
  await mongoose.syncIndexes();
  alice = await register('alice@example.com');
  bob = await register('bob@example.com');
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('register and login: no password hash leaks, duplicates and bad passwords rejected', async () => {
  assert.equal(alice.user.passwordHash, undefined);
  await api.post('/api/auth/register').send({ name: 'Again', email: 'ALICE@example.com', password: 'password123' }).expect(409);
  await api.post('/api/auth/login').send({ email: 'alice@example.com', password: 'wrong-password' }).expect(401);
  await api.post('/api/auth/login').send({ email: { $ne: null }, password: 'password123' }).expect(400);
  await api.post('/api/auth/login').send({ email: 'alice@example.com', password: 'password123' }).expect(200);
});

test('protected routes need a valid token', async () => {
  await api.get('/api/transactions').expect(401);
  await api.get('/api/auth/me').set({ Authorization: 'Bearer nonsense' }).expect(401);
});

test('create, list, filter and validate transactions', async () => {
  const { body } = await api.post('/api/transactions').set(as(alice)).send(expense).expect(201);
  assert.equal(body.transaction.amount, 249.5);
  await api.post('/api/transactions').set(as(alice))
    .send({ type: 'income', category: 'Salary', amount: 50000, date: '2026-11-01' }).expect(201);

  const all = await api.get('/api/transactions').set(as(alice)).expect(200);
  assert.deepEqual(all.body.transactions.map((t) => t.date), ['2026-12-01', '2026-11-01']);
  const december = await api.get('/api/transactions?from=2026-12-01&type=expense').set(as(alice)).expect(200);
  assert.equal(december.body.transactions.length, 1);

  for (const bad of [{ amount: -5 }, { amount: '10' }, { category: 'Salary' }, { date: '2026-02-30' }]) {
    await api.post('/api/transactions').set(as(alice)).send({ ...expense, ...bad }).expect(400);
  }
});

test('users cannot see or delete each other\'s transactions', async () => {
  const { body } = await api.get('/api/transactions').set(as(alice)).expect(200);
  const { id } = body.transactions[0];
  const bobs = await api.get('/api/transactions').set(as(bob)).expect(200);
  assert.equal(bobs.body.transactions.length, 0);
  await api.delete(`/api/transactions/${id}`).set(as(bob)).expect(404);
  await api.delete(`/api/transactions/${id}`).set(as(alice)).expect(204);
  await api.delete('/api/transactions/not-an-id').set(as(alice)).expect(404);
});

test('budget can be set and cleared', async () => {
  const set = await api.put('/api/auth/budget').set(as(alice)).send({ monthlyBudget: 20000 }).expect(200);
  assert.equal(set.body.user.monthlyBudget, 20000);
  await api.put('/api/auth/budget').set(as(alice)).send({ monthlyBudget: -1 }).expect(400);
  const cleared = await api.put('/api/auth/budget').set(as(alice)).send({ monthlyBudget: 0 }).expect(200);
  assert.equal(cleared.body.user.monthlyBudget, 0);
});

test('CSV export neutralises spreadsheet formulas', async () => {
  await api.post('/api/transactions').set(as(bob)).send({ ...expense, note: '=HYPERLINK("x")' }).expect(201);
  const res = await api.get('/api/transactions/export').set(as(bob)).expect(200);
  assert.match(res.headers['content-type'], /text\/csv/);
  assert.match(res.text, /"'=HYPERLINK\(""x""\)"/);
});
