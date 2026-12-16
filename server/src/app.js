import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { authRoutes } from './routes/auth.routes.js';
import { transactionRoutes } from './routes/transaction.routes.js';
import { errorHandler, notFound } from './middleware/error.js';

export function createApp(config) {
  const app = express();
  app.set('trust proxy', 1); // Render and Railway sit behind one proxy
  app.locals.config = config;

  app.use(helmet());
  app.use(cors({ origin: config.clientOrigins }));
  app.use(express.json({ limit: '10kb' }));

  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api/auth', authRoutes());
  app.use('/api/transactions', transactionRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
