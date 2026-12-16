import * as service from '../services/transaction.service.js';
import { parseFilters, parseTransaction } from '../utils/validate.js';

export async function list(req, res) {
  const transactions = await service.list(req.user.id, parseFilters(req.query));
  res.json({ transactions: transactions.map((t) => t.toPublic()) });
}

export async function create(req, res) {
  const transaction = await service.create(req.user.id, parseTransaction(req.body));
  res.status(201).json({ transaction: transaction.toPublic() });
}

export async function remove(req, res) {
  await service.remove(req.user.id, req.params.id);
  res.status(204).end();
}

export async function exportCsv(req, res) {
  const transactions = await service.list(req.user.id, parseFilters(req.query));
  res.attachment('transactions.csv').type('text/csv').send(`﻿${service.toCsv(transactions)}`);
}
