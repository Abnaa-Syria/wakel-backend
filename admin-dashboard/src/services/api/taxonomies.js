import apiClient from './client';

const taxonomiesService = {
  // Countries
  getCountries: (params) => apiClient.get('/countries', { params }),
  getCountry: (id) => apiClient.get(`/countries/${id}`),
  createCountry: (data) => apiClient.post('/countries', data),
  updateCountry: (id, data) => apiClient.put(`/countries/${id}`, data),
  deleteCountry: (id) => apiClient.delete(`/countries/${id}`),

  // Languages
  getLanguages: (params) => apiClient.get('/languages', { params }),
  createLanguage: (data) => apiClient.post('/languages', data),
  updateLanguage: (id, data) => apiClient.put(`/languages/${id}`, data),
  deleteLanguage: (id) => apiClient.delete(`/languages/${id}`),

  // Governorates
  getGovernorates: (params) => apiClient.get('/governorates', { params }),
  createGovernorate: (data) => apiClient.post('/governorates', data),
  updateGovernorate: (id, data) => apiClient.put(`/governorates/${id}`, data),
  deleteGovernorate: (id) => apiClient.delete(`/governorates/${id}`),

  // Areas
  getAreas: (params) => apiClient.get('/areas', { params }),
  createArea: (data) => apiClient.post('/areas', data),
  updateArea: (id, data) => apiClient.put(`/areas/${id}`, data),
  deleteArea: (id) => apiClient.delete(`/areas/${id}`),

  // Specializations
  getSpecializations: (params) => apiClient.get('/specializations', { params }),
  createSpecialization: (data) => apiClient.post('/specializations', data),
  updateSpecialization: (id, data) => apiClient.put(`/specializations/${id}`, data),
  deleteSpecialization: (id) => apiClient.delete(`/specializations/${id}`),
};

export default taxonomiesService;

