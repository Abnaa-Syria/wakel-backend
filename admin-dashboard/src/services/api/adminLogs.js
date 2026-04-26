import apiClient from './client';

const adminLogsService = {
  getAll: (params) => apiClient.get('/admin-logs', { params }),
  getEntities: () => apiClient.get('/admin-logs/entities'),
  getActions: () => apiClient.get('/admin-logs/actions'),
};

export default adminLogsService;

