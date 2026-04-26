import apiClient from './client';

const lawyersService = {
  getAll: (params) => apiClient.get('/lawyers', { params }),
  getById: (id) => apiClient.get(`/lawyers/${id}`),
  update: (id, data) => apiClient.put(`/lawyers/${id}`, data),
  delete: (id) => apiClient.delete(`/lawyers/${id}`),
  // Onboarding management
  approveOnboarding: (id) => apiClient.patch(`/lawyer-onboarding/${id}/approve`),
  rejectOnboarding: (id, data) => apiClient.patch(`/lawyer-onboarding/${id}/reject`, data),
};

export default lawyersService;

