import apiClient from './client';

const notificationsService = {
  getAll: (params) => apiClient.get('/notifications', { params }),
  broadcast: (data) => apiClient.post('/notifications/broadcast', data),
  markAsRead: (id) => apiClient.post(`/notifications/${id}/read`),
  markAllAsRead: () => apiClient.post('/notifications/read-all'),
};

export default notificationsService;

