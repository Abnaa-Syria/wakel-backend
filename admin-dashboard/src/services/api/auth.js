import apiClient from './client';

const authService = {
  login: (data) => apiClient.post('/auth/login', data),
  logout: () => apiClient.post('/auth/logout'),
  getMe: () => apiClient.get('/auth/me'),
  refreshToken: (refreshToken) => apiClient.post('/auth/refresh-token', { refreshToken }),
  changePassword: (data) => apiClient.post('/auth/change-password', data),
};

export default authService;

