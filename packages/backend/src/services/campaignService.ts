import sequelize from '../database/sequelize';
import { Campaign, CampaignRecipient, Recipient } from '../models';
import { AppError } from '../middleware/errorHandler';
import { QueryTypes } from 'sequelize';

export async function listCampaigns(userId: string, page: number, limit: number, status?: string) {
  const offset = (page - 1) * limit;
  const where: Record<string, unknown> = { created_by: userId };
  if (status) where.status = status;
  const { count, rows } = await Campaign.findAndCountAll({
    where,
    limit,
    offset,
    order: [['created_at', 'DESC']],
  });
  return { data: rows, total: count, page, limit };
}

export async function createCampaign(
  userId: string,
  data: { name: string; subject: string; body: string; recipientIds: string[] },
) {
  const result = await sequelize.transaction(async (t) => {
    const campaign = await Campaign.create(
      { name: data.name, subject: data.subject, body: data.body, created_by: userId },
      { transaction: t },
    );
    await CampaignRecipient.bulkCreate(
      data.recipientIds.map((id) => ({ campaign_id: campaign.id, recipient_id: id })),
      { transaction: t },
    );
    return campaign;
  });
  return result;
}

export async function getCampaignById(userId: string, id: string) {
  const campaign = await Campaign.findOne({ where: { id, created_by: userId } });
  if (!campaign) throw new AppError(404, 'CAMPAIGN_NOT_FOUND', 'Campaign not found');
  return campaign;
}

export async function updateCampaign(
  userId: string,
  id: string,
  data: { name?: string; subject?: string; body?: string; recipientIds?: string[] },
) {
  const campaign = await Campaign.findOne({ where: { id, created_by: userId } });
  if (!campaign) throw new AppError(404, 'CAMPAIGN_NOT_FOUND', 'Campaign not found');
  if (campaign.status !== 'draft') throw new AppError(400, 'CAMPAIGN_NOT_DRAFT', 'Only draft campaigns can be updated');

  await sequelize.transaction(async (t) => {
    const updates: Partial<{ name: string; subject: string; body: string }> = {};
    if (data.name !== undefined) updates.name = data.name;
    if (data.subject !== undefined) updates.subject = data.subject;
    if (data.body !== undefined) updates.body = data.body;
    if (Object.keys(updates).length) await campaign.update(updates, { transaction: t });

    if (data.recipientIds !== undefined) {
      await CampaignRecipient.destroy({ where: { campaign_id: id }, transaction: t });
      await CampaignRecipient.bulkCreate(
        data.recipientIds.map((rid) => ({ campaign_id: id, recipient_id: rid })),
        { transaction: t },
      );
    }
  });

  return campaign.reload();
}

export async function deleteCampaign(userId: string, id: string) {
  const campaign = await Campaign.findOne({ where: { id, created_by: userId } });
  if (!campaign) throw new AppError(404, 'CAMPAIGN_NOT_FOUND', 'Campaign not found');
  if (campaign.status !== 'draft') throw new AppError(400, 'CAMPAIGN_NOT_DRAFT', 'Only draft campaigns can be deleted');
  await campaign.destroy();
}

export async function scheduleCampaign(userId: string, id: string, scheduled_at: string) {
  const campaign = await Campaign.findOne({ where: { id, created_by: userId } });
  if (!campaign) throw new AppError(404, 'CAMPAIGN_NOT_FOUND', 'Campaign not found');
  if (campaign.status !== 'draft') throw new AppError(400, 'CAMPAIGN_NOT_DRAFT', 'Only draft campaigns can be scheduled');
  await campaign.update({ scheduled_at: new Date(scheduled_at), status: 'scheduled' });
  return campaign;
}

export async function sendCampaign(userId: string, id: string) {
  const campaign = await Campaign.findOne({ where: { id, created_by: userId } });
  if (!campaign) throw new AppError(404, 'CAMPAIGN_NOT_FOUND', 'Campaign not found');
  if (campaign.status !== 'scheduled') throw new AppError(400, 'CAMPAIGN_NOT_SCHEDULED', 'Only scheduled campaigns can be sent');
  await campaign.update({ status: 'sending' });
  setImmediate(() => simulateSend(id));
  return campaign;
}

export async function getStats(userId: string, id: string) {
  const campaign = await Campaign.findOne({ where: { id, created_by: userId } });
  if (!campaign) throw new AppError(404, 'CAMPAIGN_NOT_FOUND', 'Campaign not found');

  const rows = await sequelize.query<{
    total: string;
    sent: string;
    failed: string;
    opened: string;
  }>(
    `SELECT
      COUNT(*) AS total,
      COUNT(*) FILTER (WHERE status = 'sent') AS sent,
      COUNT(*) FILTER (WHERE status = 'failed') AS failed,
      COUNT(*) FILTER (WHERE opened_at IS NOT NULL) AS opened
    FROM campaign_recipients
    WHERE campaign_id = :campaignId`,
    { replacements: { campaignId: id }, type: QueryTypes.SELECT },
  );

  const row = rows[0] ?? { total: '0', sent: '0', failed: '0', opened: '0' };
  const total = Number(row.total);
  const sent = Number(row.sent);
  const failed = Number(row.failed);
  const opened = Number(row.opened);

  return {
    total,
    sent,
    failed,
    opened,
    open_rate: total > 0 ? opened / total : 0,
    send_rate: total > 0 ? sent / total : 0,
  };
}

export async function getCampaignRecipients(userId: string, id: string) {
  const campaign = await Campaign.findOne({ where: { id, created_by: userId } });
  if (!campaign) throw new AppError(404, 'CAMPAIGN_NOT_FOUND', 'Campaign not found');

  const rows = await sequelize.query<{
    id: string;
    recipient_id: string;
    email: string;
    name: string;
    status: string;
    sent_at: Date | null;
  }>(
    `SELECT r.id, cr.recipient_id, r.email, r.name, cr.status, cr.sent_at
     FROM campaign_recipients cr
     JOIN recipients r ON r.id = cr.recipient_id
     WHERE cr.campaign_id = :campaignId
     ORDER BY r.email`,
    { replacements: { campaignId: id }, type: QueryTypes.SELECT },
  );
  return rows;
}

async function simulateSend(campaignId: string) {
  try {
    const recipients = await CampaignRecipient.findAll({ where: { campaign_id: campaignId } });
    for (const cr of recipients) {
      const status = Math.random() > 0.1 ? 'sent' : 'failed';
      await cr.update({ status, sent_at: new Date() });
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    await Campaign.update({ status: 'sent', updated_at: new Date() }, { where: { id: campaignId } });
  } catch (err) {
    console.error('simulateSend error', err);
  }
}
