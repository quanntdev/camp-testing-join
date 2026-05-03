import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth';
import * as recipientController from '../controllers/recipientController';

const router = Router();

const createRecipientSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(255),
});

function validate(schema: z.ZodTypeAny) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.errors[0].message, code: 'VALIDATION_ERROR' });
    }
    req.body = result.data;
    next();
  };
}

router.use(authenticate);
router.get('/', recipientController.listRecipients);
router.post('/', validate(createRecipientSchema), recipientController.createRecipient);

export default router;
