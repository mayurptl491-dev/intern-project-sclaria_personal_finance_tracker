// Keep in sync with server/src/utils/categories.js
export const CATEGORIES = {
  income: ['Salary', 'Freelance', 'Investment', 'Gift', 'Other'],
  expense: ['Food', 'Rent', 'Transport', 'Shopping', 'Bills', 'Health', 'Education', 'Entertainment', 'Other'],
};

// Colour belongs to the category, so filtering never repaints the chart.
export const CATEGORY_COLORS = Object.fromEntries(
  CATEGORIES.expense.map((name, i) => [name, name === 'Other' ? 'var(--c-other)' : `var(--c${i + 1})`]),
);
