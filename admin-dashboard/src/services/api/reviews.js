import apiClient from './client';

const reviewsService = {
  getAll: (params) => apiClient.get('/reviews/admin/all', { params }),
  getById: (id) => apiClient.get(`/reviews/${id}`),
  moderate: (id, data) => apiClient.patch(`/reviews/admin/${id}/moderate`, data),
  delete: (id) => apiClient.delete(`/reviews/admin/${id}`),
};

export default reviewsService;

