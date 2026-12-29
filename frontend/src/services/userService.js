import api, { unwrapApiResponse } from './api';

/**
 * User profile API service — strictly mapped to docs/API_CONTRACT.md:
 *   GET   /api/users/profile
 *   PATCH /api/users/profile
 */
export const userService = {
  async getProfile() {
    const response = await api.get('/users/profile');
    return unwrapApiResponse(response);
  },

  async updateProfile(payload) {
    const response = await api.patch('/users/profile', payload);
    return unwrapApiResponse(response);
  },
};
