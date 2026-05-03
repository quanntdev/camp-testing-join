import client from './client';

export const getRecipients = (page = 1, limit = 100) =>
  client.get('/recipients', { params: { page, limit } }).then(r => r.data);

export const createRecipient = (data: { email: string; name: string }) =>
  client.post('/recipients', data).then(r => r.data);
