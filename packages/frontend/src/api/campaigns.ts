import client from './client';

export const getCampaigns = (page = 1, limit = 20, status?: string) =>
  client.get('/campaigns', { params: { page, limit, ...(status ? { status } : {}) } }).then(r => r.data);

export const createCampaign = (data: { name: string; subject: string; body: string; recipientIds: string[] }) =>
  client.post('/campaigns', data).then(r => r.data.data);

export const getCampaign = (id: string) =>
  client.get(`/campaigns/${id}`).then(r => r.data.data);

export const updateCampaign = (id: string, data: Partial<{ name: string; subject: string; body: string }>) =>
  client.patch(`/campaigns/${id}`, data).then(r => r.data);

export const deleteCampaign = (id: string) =>
  client.delete(`/campaigns/${id}`).then(r => r.data);

export const scheduleCampaign = (id: string, scheduled_at: string) =>
  client.post(`/campaigns/${id}/schedule`, { scheduled_at }).then(r => r.data);

export const sendCampaign = (id: string) =>
  client.post(`/campaigns/${id}/send`).then(r => r.data);

export const getCampaignStats = (id: string) =>
  client.get(`/campaigns/${id}/stats`).then(r => r.data.data);

export const getCampaignRecipients = (id: string) =>
  client.get(`/campaigns/${id}/recipients`).then(r => r.data.data);
