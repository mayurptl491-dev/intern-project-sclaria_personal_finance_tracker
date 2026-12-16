// No database needed: these requests and inputs are rejected before any query runs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { parseFilters, parseLogin, parseRegistration, parseTransaction } from '../src/utils/validate.js';
import { toCsv } from '../src/services/transaction.service.js';

const api = request(createApp({ jwtSecret: 'x'.repeat(40), jwtExpiresIn: '1h', clientOrigins: ['http://localhost:5173'] }));
const expense = { type: 'expense', category: 'Food', amount: 249.5, date: '2026-12-01' };

test('transaction input is validated and converted to paise', () => {
  assert.equal(parseTransaction(expense).amountMinor, 24950);
  for (const bad of [{ amount: -5 }, { amount: '10' }, { category: 'Salary' }, { date: '2026-02-30' }, { type: 'x' }]) {
    assert.throws(() => parseTransaction({ ...expense, ...bad }), { status: 400 });
  }
});

test('query operators are rejected', () => {
  assert.throws(() => parseLogin({ email: { $ne: null }, password: 'password123' }), { status: 400 });
  assert.throws(() => parseFilters({ type: { $ne: null } }), { status: 400 });
  assert.throws(() => parseRegistration({ name: 'A B', email: 'a@b.co', password: 'short' }), { status: 400 });
});

test('protected routes need a token, unknown routes are 404', async () => {
  await api.get('/api/health').expect(200);
  await api.get('/api/transactions').expect(401);
  await api.get('/api/auth/me').set({ Authorization: 'Bearer nonsense' }).expect(401);
  await api.get('/api/nope').expect(404);
  await api.post('/api/auth/login').send({}).expect(400);
});

test('CSV export neutralises spreadsheet formulas', () => {
  const csv = toCsv([{ date: '2026-12-01', type: 'expense', category: 'Food', amountMinor: 100, note: '=1+1' }]);
  assert.match(csv, /"'=1\+1"/);
});
