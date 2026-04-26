import apiClient from './client';

const plansService = {
  getAll: (params) => apiClient.get('/plans', { params }),
  getById: (id) => apiClient.get(`/plans/${id}`),
  create: (data) => apiClient.post('/plans', data),
  update: (id, data) => apiClient.put(`/plans/${id}`, data),
  delete: (id) => apiClient.delete(`/plans/${id}`),
};

export default plansService;

