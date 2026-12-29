import api, { unwrapApiResponse } from './api';

/**
 * Application API service — strictly mapped to docs/API_CONTRACT.md:
 *   POST  /api/applications
 *   GET   /api/applications/my
 *   GET   /api/applications/recruiter
 *   PATCH /api/applications/:id/status
 */
export const applicationService = {
  async apply(payload) {
    const response = await api.post('/applications', payload);
    return unwrapApiResponse(response);
  },

  async getMyApplications(params = {}) {
    const response = await api.get('/applications/my', { params });
    return unwrapApiResponse(response);
  },

  async getRecruiterApplications(params = {}) {
    const response = await api.get('/applications/recruiter', { params });
    return unwrapApiResponse(response);
  },

  async updateApplicationStatus(id, payload) {
    const response = await api.patch(
      `/applications/${encodeURIComponent(id)}/status`,
      payload
    );
    return unwrapApiResponse(response);
  },
};
