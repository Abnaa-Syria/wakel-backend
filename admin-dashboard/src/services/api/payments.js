import apiClient from './client';

const paymentsService = {
  getAll: (params) => apiClient.get('/payments', { params }),
  getById: (id) => apiClient.get(`/payments/${id}`),
  getRevenueSummary: () => apiClient.get('/payments/revenue-summary'),
  complete: (id) => apiClient.patch(`/payments/${id}/complete`),
  fail: (id) => apiClient.patch(`/payments/${id}/fail`),
  refund: (id) => apiClient.patch(`/payments/${id}/refund`),
};

export default paymentsService;

