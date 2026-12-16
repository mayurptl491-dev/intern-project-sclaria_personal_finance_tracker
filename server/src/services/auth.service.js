import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { HttpError } from '../utils/HttpError.js';

const signToken = (user, { jwtSecret, jwtExpiresIn }) =>
  jwt.sign({ sub: user.id }, jwtSecret, { expiresIn: jwtExpiresIn, algorithm: 'HS256' });

export async function register({ name, email, password }, config) {
  if (await User.exists({ email })) throw new HttpError(409, 'An account with this email already exists');
  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 12) });
  return { token: signToken(user, config), user: user.toPublic() };
}

export async function login({ email, password }, config) {
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'Incorrect email or password');
  }
  return { token: signToken(user, config), user: user.toPublic() };
}
