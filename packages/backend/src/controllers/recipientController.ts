import { Request, Response, NextFunction } from 'express';
import * as recipientService from '../services/recipientService';

export async function listRecipients(req: Request, res: Response, next: NextFunction) {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const result = await recipientService.listRecipients(page, limit);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function createRecipient(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, name } = req.body;
    const recipient = await recipientService.createRecipient(email, name);
    res.status(201).json({ data: recipient });
  } catch (err) {
    next(err);
  }
}
