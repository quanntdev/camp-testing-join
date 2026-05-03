import client from './client';

export const register = (data: { email: string; name: string; password: string }) =>
  client.post('/auth/register', data).then(r => r.data.data);

export const login = (data: { email: string; password: string }) =>
  client.post('/auth/login', data).then(r => r.data.data);
