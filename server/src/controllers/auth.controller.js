import * as authService from '../services/auth.service.js';
import { parseAmount, parseLogin, parseRegistration } from '../utils/validate.js';

export async function register(req, res) {
  res.status(201).json(await authService.register(parseRegistration(req.body), req.app.locals.config));
}

export async function login(req, res) {
  res.json(await authService.login(parseLogin(req.body), req.app.locals.config));
}

export function me(req, res) {
  res.json({ user: req.user.toPublic() });
}

export async function updateBudget(req, res) {
  const value = req.body?.monthlyBudget;
  req.user.budgetMinor = value === 0 ? 0 : parseAmount(value, 'Budget'); // 0 clears the budget
  await req.user.save();
  res.json({ user: req.user.toPublic() });
}
