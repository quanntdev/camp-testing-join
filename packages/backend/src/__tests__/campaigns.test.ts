import request from 'supertest';
import app from '../app';
import sequelize from '../database/sequelize';
import { resetDb } from './setup';
import { Recipient, Campaign } from '../models';

let token: string;
let recipientId: string;

async function registerAndLogin() {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ email: 'camp@test.com', name: 'Camp User', password: 'password123' });
  token = res.body.data.token;
}

async function createTestRecipient() {
  const r = await Recipient.create({ email: 'recip@test.com', name: 'Recip One' });
  recipientId = r.id;
}

beforeAll(async () => {
  await sequelize.authenticate();
});

beforeEach(async () => {
  await resetDb();
  await registerAndLogin();
  await createTestRecipient();
});

afterAll(async () => {
  await sequelize.close();
});

describe('POST /api/campaigns', () => {
  it('creates a campaign and returns 201', async () => {
    const res = await request(app)
      .post('/api/campaigns')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'My Campaign', subject: 'Hello', body: 'Body text', recipientIds: [recipientId] });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ name: 'My Campaign', status: 'draft' });
  });

  it('returns 401 without auth token', async () => {
    const res = await request(app)
      .post('/api/campaigns')
      .send({ name: 'Unauth', subject: 'S', body: 'B', recipientIds: [recipientId] });

    expect(res.status).toBe(401);
  });
});

describe('PATCH /api/campaigns/:id', () => {
  it('returns 400 with CAMPAIGN_NOT_DRAFT when campaign is scheduled', async () => {
    const createRes = await request(app)
      .post('/api/campaigns')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Camp', subject: 'Subj', body: 'Body', recipientIds: [recipientId] });

    const campaignId = createRes.body.data.id;

    const futureDate = new Date(Date.now() + 86400000).toISOString();
    await request(app)
      .post(`/api/campaigns/${campaignId}/schedule`)
      .set('Authorization', `Bearer ${token}`)
      .send({ scheduled_at: futureDate });

    const res = await request(app)
      .patch(`/api/campaigns/${campaignId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Updated' });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('CAMPAIGN_NOT_DRAFT');
  });
});

describe('DELETE /api/campaigns/:id', () => {
  it('returns 400 on deleting a scheduled campaign', async () => {
    const createRes = await request(app)
      .post('/api/campaigns')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Camp', subject: 'Subj', body: 'Body', recipientIds: [recipientId] });

    const campaignId = createRes.body.data.id;
    const futureDate = new Date(Date.now() + 86400000).toISOString();
    await request(app)
      .post(`/api/campaigns/${campaignId}/schedule`)
      .set('Authorization', `Bearer ${token}`)
      .send({ scheduled_at: futureDate });

    const res = await request(app)
      .delete(`/api/campaigns/${campaignId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('CAMPAIGN_NOT_DRAFT');
  });
});

describe('POST /api/campaigns/:id/schedule', () => {
  it('returns 400 with past scheduled_at', async () => {
    const createRes = await request(app)
      .post('/api/campaigns')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Camp', subject: 'Subj', body: 'Body', recipientIds: [recipientId] });

    const campaignId = createRes.body.data.id;
    const pastDate = new Date(Date.now() - 86400000).toISOString();

    const res = await request(app)
      .post(`/api/campaigns/${campaignId}/schedule`)
      .set('Authorization', `Bearer ${token}`)
      .send({ scheduled_at: pastDate });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });
});

describe('POST /api/campaigns/:id/send', () => {
  it('returns 202 and status becomes sending', async () => {
    const createRes = await request(app)
      .post('/api/campaigns')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Camp', subject: 'Subj', body: 'Body', recipientIds: [recipientId] });

    const campaignId = createRes.body.data.id;
    const futureDate = new Date(Date.now() + 86400000).toISOString();
    await request(app)
      .post(`/api/campaigns/${campaignId}/schedule`)
      .set('Authorization', `Bearer ${token}`)
      .send({ scheduled_at: futureDate });

    const res = await request(app)
      .post(`/api/campaigns/${campaignId}/send`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(202);
    expect(res.body.data.status).toBe('sending');
  });
});
