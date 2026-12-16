import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyFilters, expenseByCategory, monthlyTrend, totals } from '../src/utils/stats.js';

const data = [
  { type: 'income', category: 'Salary', amount: 1000, date: '2026-01-05' },
  { type: 'expense', category: 'Food', amount: 0.1, date: '2026-01-06' },
  { type: 'expense', category: 'Food', amount: 0.2, date: '2025-12-31' },
];

test('totals have no floating-point drift', () => {
  assert.deepEqual(totals(data), { income: 1000, expense: 0.3, balance: 999.7 });
  assert.deepEqual(expenseByCategory(data), [{ name: 'Food', value: 0.3 }]);
});

test('monthly trend crosses year boundaries and keeps empty months', () => {
  const trend = monthlyTrend(data, '2026-02', 3);
  assert.deepEqual(trend.map((m) => m.month), ['2025-12', '2026-01', '2026-02']);
  assert.deepEqual(trend[2], { month: '2026-02', income: 0, expense: 0 });
});

test('filters combine and date bounds are inclusive', () => {
  assert.equal(applyFilters(data, { type: 'expense', from: '2026-01-06', to: '2026-01-06' }).length, 1);
});
