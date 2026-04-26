import apiClient from './client';

const subscriptionsService = {
  getAll: (params) => apiClient.get('/subscriptions/admin/all', { params }),
};

export default subscriptionsService;

