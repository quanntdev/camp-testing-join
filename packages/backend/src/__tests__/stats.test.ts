import request from 'supertest';
import app from '../app';
import sequelize from '../database/sequelize';
import { resetDb } from './setup';
import { Recipient, Campaign, CampaignRecipient } from '../models';

let token: string;
let userId: string;

beforeAll(async () => {
  await sequelize.authenticate();
});

beforeEach(async () => {
  await resetDb();
  const res = await request(app)
    .post('/api/auth/register')
    .send({ email: 'stats@test.com', name: 'Stats User', password: 'password123' });
  token = res.body.data.token;
  userId = res.body.data.user.id;
});

afterAll(async () => {
  await sequelize.close();
});

describe('GET /api/campaigns/:id/stats', () => {
  it('returns correct shape with open_rate and send_rate', async () => {
    const r1 = await Recipient.create({ email: 'r1@test.com', name: 'R1' });
    const r2 = await Recipient.create({ email: 'r2@test.com', name: 'R2' });

    const campaign = await Campaign.create({
      name: 'Stats Camp',
      subject: 'Test',
      body: 'Body',
      created_by: userId,
    });

    await CampaignRecipient.bulkCreate([
      { campaign_id: campaign.id, recipient_id: r1.id, status: 'sent', sent_at: new Date(), opened_at: new Date() },
      { campaign_id: campaign.id, recipient_id: r2.id, status: 'failed', sent_at: null, opened_at: null },
    ]);

    const res = await request(app)
      .get(`/api/campaigns/${campaign.id}/stats`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    const stats = res.body.data;
    expect(stats).toMatchObject({
      total: 2,
      sent: 1,
      failed: 1,
      opened: 1,
    });
    expect(typeof stats.open_rate).toBe('number');
    expect(typeof stats.send_rate).toBe('number');
    expect(stats.open_rate).toBeCloseTo(0.5);
    expect(stats.send_rate).toBeCloseTo(0.5);
  });

  it('returns zeros for empty campaign', async () => {
    const campaign = await Campaign.create({
      name: 'Empty Camp',
      subject: 'Test',
      body: 'Body',
      created_by: userId,
    });

    const res = await request(app)
      .get(`/api/campaigns/${campaign.id}/stats`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    const stats = res.body.data;
    expect(stats).toMatchObject({ total: 0, sent: 0, failed: 0, opened: 0, open_rate: 0, send_rate: 0 });
  });
});
