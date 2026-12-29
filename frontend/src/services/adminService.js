import api, { unwrapApiResponse } from './api';

/**
 * Admin API service — strictly mapped to docs/API_CONTRACT.md:
 *   GET   /api/admin/dashboard
 *   GET   /api/admin/users
 *   PATCH /api/admin/users/:id/status
 *   GET   /api/admin/jobs
 *   PATCH /api/admin/jobs/:id/status
 */
export const adminService = {
  async getDashboard() {
    const response = await api.get('/admin/dashboard');
    return unwrapApiResponse(response);
  },

  async getUsers(params = {}) {
    const response = await api.get('/admin/users', { params });
    return unwrapApiResponse(response);
  },

  async updateUserStatus(id, payload) {
    const response = await api.patch(
      `/admin/users/${encodeURIComponent(id)}/status`,
      payload
    );
    return unwrapApiResponse(response);
  },

  async getJobs(params = {}) {
    const response = await api.get('/admin/jobs', { params });
    return unwrapApiResponse(response);
  },

  async updateJobStatus(id, payload) {
    const response = await api.patch(
      `/admin/jobs/${encodeURIComponent(id)}/status`,
      payload
    );
    return unwrapApiResponse(response);
  },
};
