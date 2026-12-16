import { Router } from 'express';
import * as transactions from '../controllers/transaction.controller.js';
import { requireAuth } from '../middleware/auth.js';

export const transactionRoutes = Router();

transactionRoutes.use(requireAuth);
transactionRoutes.get('/', transactions.list);
transactionRoutes.get('/export', transactions.exportCsv);
transactionRoutes.post('/', transactions.create);
transactionRoutes.delete('/:id', transactions.remove);
