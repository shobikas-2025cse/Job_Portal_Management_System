import api, { unwrapApiResponse } from './api';

const path = id => '/applications/' + encodeURIComponent(id);

export const applicationService = {
  async apply(jobId, form) {
    return unwrapApiResponse(await api.post(path(jobId), form, {
      headers: { 'Content-Type': undefined },
      timeout: 60000,
    }));
  },

  async list({ jobId, ...params }, signal) {
    const url = jobId ? '/applications/recruiter/jobs/' + encodeURIComponent(jobId) : '/applications/my';
    return unwrapApiResponse(await api.get(url, { params, signal }));
  },

  async details({ id }, signal) {
    return unwrapApiResponse(await api.get(path(id), { signal }));
  },

  async summary(_, signal) {
    return unwrapApiResponse(await api.get('/applications/recruiter/summary', { signal }));
  },

  async updateApplicationStatus(id, status) {
    return unwrapApiResponse(await api.patch(path(id) + '/status', { status }));
  },

  async download(id, extension) {
    const { data } = await api.get(path(id) + '/resume', { responseType: 'blob', timeout: 60000 });
    const url = URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'resume.' + extension;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
  },
};
