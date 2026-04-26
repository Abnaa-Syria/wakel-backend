import apiClient from './client';

const faqsService = {
  getAll: (params) => apiClient.get('/faqs', { params }),
  getById: (id) => apiClient.get(`/faqs/${id}`),
  create: (data) => apiClient.post('/faqs', data),
  update: (id, data) => apiClient.put(`/faqs/${id}`, data),
  delete: (id) => apiClient.delete(`/faqs/${id}`),
};

export default faqsService;

