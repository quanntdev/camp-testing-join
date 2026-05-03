import { Recipient } from '../models';
import { AppError } from '../middleware/errorHandler';

export async function listRecipients(page: number, limit: number) {
  const offset = (page - 1) * limit;
  const { count, rows } = await Recipient.findAndCountAll({ limit, offset, order: [['created_at', 'DESC']] });
  return { data: rows, total: count, page, limit };
}

export async function createRecipient(email: string, name: string) {
  const existing = await Recipient.findOne({ where: { email } });
  if (existing) throw new AppError(409, 'EMAIL_TAKEN', 'Recipient email already exists');
  const recipient = await Recipient.create({ email, name });
  return recipient;
}
