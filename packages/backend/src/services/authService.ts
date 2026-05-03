import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models';
import { AppError } from '../middleware/errorHandler';

export async function register(email: string, name: string, password: string) {
  const existing = await User.findOne({ where: { email } });
  if (existing) throw new AppError(409, 'EMAIL_TAKEN', 'Email already in use');
  const password_hash = await bcrypt.hash(password, 10);
  const user = await User.create({ email, name, password_hash });
  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, { expiresIn: '7d' });
  return { token, user: { id: user.id, email: user.email, name: user.name } };
}

export async function login(email: string, password: string) {
  const user = await User.findOne({ where: { email } });
  if (!user) throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, { expiresIn: '7d' });
  return { token, user: { id: user.id, email: user.email, name: user.name } };
}
