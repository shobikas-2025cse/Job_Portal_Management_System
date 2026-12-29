import api, { unwrapApiResponse } from './api';

/**
 * Job API service — strictly mapped to docs/API_CONTRACT.md:
 *   GET    /api/jobs
 *   GET    /api/jobs/:id
 *   POST   /api/jobs
 *   PATCH  /api/jobs/:id
 *   DELETE /api/jobs/:id
 */
export const jobService = {
  async getJobs(params = {}, signal) {
    const response = await api.get('/jobs', { params, signal });
    return unwrapApiResponse(response);
  },

  async getJobById(id, signal) {
    const response = await api.get(`/jobs/${encodeURIComponent(id)}`, { signal });
    return unwrapApiResponse(response);
  },

  async createJob(payload) {
    const response = await api.post('/jobs', payload);
    return unwrapApiResponse(response);
  },

  async updateJob(id, payload) {
    const response = await api.patch(`/jobs/${encodeURIComponent(id)}`, payload);
    return unwrapApiResponse(response);
  },

  async deleteJob(id) {
    const response = await api.delete(`/jobs/${encodeURIComponent(id)}`);
    return unwrapApiResponse(response);
  },
};
