import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth';
import * as campaignController from '../controllers/campaignController';

const router = Router();

const createCampaignSchema = z.object({
  name: z.string().min(1).max(255),
  subject: z.string().min(1).max(500),
  body: z.string().min(1),
  recipientIds: z.array(z.string().uuid()).min(1),
});

const updateCampaignSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  subject: z.string().min(1).max(500).optional(),
  body: z.string().min(1).optional(),
  recipientIds: z.array(z.string().uuid()).min(1).optional(),
});

const scheduleSchema = z.object({
  scheduled_at: z
    .string()
    .datetime()
    .refine((v) => new Date(v) > new Date(), { message: 'scheduled_at must be a future timestamp' }),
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

router.get('/', campaignController.listCampaigns);
router.post('/', validate(createCampaignSchema), campaignController.createCampaign);
router.get('/:id', campaignController.getCampaign);
router.patch('/:id', validate(updateCampaignSchema), campaignController.updateCampaign);
router.delete('/:id', campaignController.deleteCampaign);
router.post('/:id/schedule', validate(scheduleSchema), campaignController.scheduleCampaign);
router.post('/:id/send', campaignController.sendCampaign);
router.get('/:id/stats', campaignController.getStats);
router.get('/:id/recipients', campaignController.getCampaignRecipients);

export default router;
