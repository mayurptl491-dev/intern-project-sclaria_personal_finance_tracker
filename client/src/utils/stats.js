// Add in paise to avoid floating-point drift (0.1 + 0.2 !== 0.3).
const paise = (value) => Math.round(value * 100);

export function totals(transactions) {
  const sum = { income: 0, expense: 0 };
  for (const t of transactions) sum[t.type] += paise(t.amount);
  return { income: sum.income / 100, expense: sum.expense / 100, balance: (sum.income - sum.expense) / 100 };
}

export function expenseByCategory(transactions) {
  const sums = new Map();
  for (const t of transactions) {
    if (t.type === 'expense') sums.set(t.category, (sums.get(t.category) ?? 0) + paise(t.amount));
  }
  return [...sums].map(([name, value]) => ({ name, value: value / 100 })).sort((a, b) => b.value - a.value);
}

// The `count` months ending at endMonth (YYYY-MM), including months with no activity.
export function monthlyTrend(transactions, endMonth, count = 6) {
  const [year, month] = endMonth.split('-').map(Number);
  return Array.from({ length: count }, (_, i) => {
    const key = new Date(Date.UTC(year, month - count + i, 1)).toISOString().slice(0, 7);
    const { income, expense } = totals(transactions.filter((t) => t.date.startsWith(key)));
    return { month: key, income, expense };
  });
}

export function applyFilters(transactions, { type, category, from, to }) {
  return transactions.filter(
    (t) =>
      (!type || t.type === type) &&
      (!category || t.category === category) &&
      (!from || t.date >= from) &&
      (!to || t.date <= to),
  );
}
