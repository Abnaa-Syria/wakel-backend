import apiClient from './client';

const requestApplicationsService = {
  getAll: (params) => apiClient.get('/request-applications/admin/all', { params }),
  accept: (id) => apiClient.post(`/request-applications/${id}/accept`),
  reject: (id) => apiClient.post(`/request-applications/${id}/reject`),
};

export default requestApplicationsService;

