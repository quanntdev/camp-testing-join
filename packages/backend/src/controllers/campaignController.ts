import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import * as campaignService from '../services/campaignService';

export async function listCampaigns(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const status = req.query.status as string | undefined;
    const result = await campaignService.listCampaigns(req.userId!, page, limit, status);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function createCampaign(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { name, subject, body, recipientIds } = req.body;
    const campaign = await campaignService.createCampaign(req.userId!, { name, subject, body, recipientIds });
    res.status(201).json({ data: campaign });
  } catch (err) {
    next(err);
  }
}

export async function getCampaign(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const campaign = await campaignService.getCampaignById(req.userId!, req.params.id);
    res.json({ data: campaign });
  } catch (err) {
    next(err);
  }
}

export async function updateCampaign(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { name, subject, body, recipientIds } = req.body;
    const campaign = await campaignService.updateCampaign(req.userId!, req.params.id, { name, subject, body, recipientIds });
    res.json({ data: campaign });
  } catch (err) {
    next(err);
  }
}

export async function deleteCampaign(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    await campaignService.deleteCampaign(req.userId!, req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function scheduleCampaign(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const campaign = await campaignService.scheduleCampaign(req.userId!, req.params.id, req.body.scheduled_at);
    res.json({ data: campaign });
  } catch (err) {
    next(err);
  }
}

export async function sendCampaign(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const campaign = await campaignService.sendCampaign(req.userId!, req.params.id);
    res.status(202).json({ data: campaign });
  } catch (err) {
    next(err);
  }
}

export async function getStats(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const stats = await campaignService.getStats(req.userId!, req.params.id);
    res.json({ data: stats });
  } catch (err) {
    next(err);
  }
}

export async function getCampaignRecipients(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const recipients = await campaignService.getCampaignRecipients(req.userId!, req.params.id);
    res.json({ data: recipients });
  } catch (err) {
    next(err);
  }
}
