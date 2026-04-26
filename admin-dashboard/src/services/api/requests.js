import apiClient from './client';

const requestsService = {
  getAll: (params) => apiClient.get('/requests/admin/all', { params }),
  getById: (id) => apiClient.get(`/requests/my/${id}`),
  updateStatus: (id, data) => apiClient.patch(`/requests/admin/${id}/status`, data),
  cancel: (id) => apiClient.post(`/requests/${id}/cancel`),
};

export default requestsService;

