import mongoose from 'mongoose';
import { Transaction } from '../models/Transaction.js';
import { HttpError } from '../utils/HttpError.js';

// Every query is scoped by userId, so one user can never read or change another's data.
export const list = (userId, filter = {}) =>
  Transaction.find({ ...filter, user: userId }).sort({ date: -1, createdAt: -1 });

export const create = (userId, data) => Transaction.create({ ...data, user: userId });

export async function remove(userId, id) {
  const deleted = mongoose.isValidObjectId(id) && (await Transaction.findOneAndDelete({ _id: id, user: userId }));
  if (!deleted) throw new HttpError(404, 'Transaction not found');
}

function csvCell(value) {
  let cell = String(value);
  if (/^[=+\-@\t\r]/.test(cell)) cell = `'${cell}`; // stop spreadsheet formula injection
  return `"${cell.replaceAll('"', '""')}"`;
}

export function toCsv(transactions) {
  const rows = transactions.map((t) => [t.date, t.type, t.category, (t.amountMinor / 100).toFixed(2), t.note]);
  return [['Date', 'Type', 'Category', 'Amount', 'Note'], ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n');
}
