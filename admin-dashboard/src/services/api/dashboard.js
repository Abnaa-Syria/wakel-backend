import apiClient from './client';

const dashboardService = {
  getOverview: () => apiClient.get('/dashboard-stats/overview'),
  getMonthlyStats: () => apiClient.get('/dashboard-stats/monthly'),
};

export default dashboardService;

