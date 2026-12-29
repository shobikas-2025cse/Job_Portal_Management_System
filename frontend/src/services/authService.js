import api, { unwrapApiResponse } from './api';

export const authService = {
  async register(payload) {
    const response = await api.post('/auth/register', payload);
    return unwrapApiResponse(response);
  },

  async login(credentials) {
    const response = await api.post('/auth/login', credentials);
    return unwrapApiResponse(response);
  },

  async getCurrentUser(signal) {
    const response = await api.get('/auth/me', { signal });
    return unwrapApiResponse(response);
  },
};
