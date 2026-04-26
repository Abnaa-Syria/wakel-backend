import apiClient from './client';

const settingsService = {
  getAll: () => apiClient.get('/settings'),
  getByKey: (key) => apiClient.get(`/settings/${key}`),
  getByGroup: (group) => apiClient.get(`/settings/group/${group}`),
  upsert: (key, data) => apiClient.put(`/settings/${key}`, data),
  bulkUpsert: (settings) => apiClient.put('/settings/bulk', { settings }),
  delete: (key) => apiClient.delete(`/settings/${key}`),
};

export default settingsService;

