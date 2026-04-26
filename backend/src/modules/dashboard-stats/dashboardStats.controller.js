const service = require('./dashboardStats.service');
const ApiResponse = require('../../common/responses/ApiResponse');

class DashboardStatsController {
  async overview(req, res, next) { try { return ApiResponse.success(res, { data: await service.getOverview() }); } catch (e) { next(e); } }
  async monthly(req, res, next) { try { return ApiResponse.success(res, { data: await service.getMonthlyStats() }); } catch (e) { next(e); } }
}

module.exports = new DashboardStatsController();

