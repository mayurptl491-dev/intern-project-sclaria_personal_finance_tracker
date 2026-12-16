import { CATEGORIES } from './categories.js';
import { HttpError } from './HttpError.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MAX_AMOUNT = 1_000_000_000;

const fail = (message) => {
  throw new HttpError(400, message);
};

// Every value is type-checked, so query operators such as { "$ne": null } never reach MongoDB.
const text = (value) => (typeof value === 'string' ? value.trim() : '');

export function isDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function parseRegistration(body = {}) {
  const name = text(body.name);
  const email = text(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  if (name.length < 2 || name.length > 50) fail('Name must be 2 to 50 characters');
  if (!EMAIL.test(email) || email.length > 254) fail('Enter a valid email address');
  if (password.length < 8) fail('Password must be at least 8 characters');
  if (Buffer.byteLength(password) > 72) fail('Password is too long');
  return { name, email, password };
}

export function parseLogin(body = {}) {
  const email = text(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  if (!email || !password) fail('Email and password are required');
  return { email, password };
}

export function parseAmount(value, label = 'Amount') {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0.01 || value > MAX_AMOUNT) {
    fail(`${label} must be a number between 0.01 and ${MAX_AMOUNT}`);
  }
  return Math.round(value * 100);
}

export function parseTransaction(body = {}) {
  const { type, category, date } = body;
  if (!Object.hasOwn(CATEGORIES, type)) fail('Type must be income or expense');
  if (!CATEGORIES[type].includes(category)) fail(`Invalid category for ${type}`);
  if (!isDate(date)) fail('Date must be in YYYY-MM-DD format');
  const note = text(body.note);
  if (note.length > 200) fail('Note must be 200 characters or fewer');
  return { type, category, date, note, amountMinor: parseAmount(body.amount) };
}

export function parseFilters(query = {}) {
  const filter = {};
  const { type, category, from, to } = query;
  if (type) {
    if (!Object.hasOwn(CATEGORIES, type)) fail('Invalid type filter');
    filter.type = type;
  }
  if (category) {
    if (![...CATEGORIES.income, ...CATEGORIES.expense].includes(category)) fail('Invalid category filter');
    filter.category = category;
  }
  if (from || to) {
    if ((from && !isDate(from)) || (to && !isDate(to))) fail('Dates must be in YYYY-MM-DD format');
    filter.date = { ...(from && { $gte: from }), ...(to && { $lte: to }) };
  }
  return filter;
}
