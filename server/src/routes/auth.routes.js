import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as auth from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.js';

export function authRoutes() {
  const router = Router();
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: 'Too many attempts, try again later' },
  });

  router.post('/register', limiter, auth.register);
  router.post('/login', limiter, auth.login);
  router.get('/me', requireAuth, auth.me);
  router.put('/budget', requireAuth, auth.updateBudget);
  return router;
}
