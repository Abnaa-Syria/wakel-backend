const lawyersService = require('./lawyers.service');
const ApiResponse = require('../../common/responses/ApiResponse');

class LawyersController {
  async list(req, res, next) {
    try {
      const { lawyers, meta } = await lawyersService.listLawyers(req.query);
      return ApiResponse.paginated(res, { data: lawyers, meta });
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const lawyer = await lawyersService.getLawyerById(req.params.id);
      return ApiResponse.success(res, { data: lawyer });
    } catch (error) {
      next(error);
    }
  }

  async getMyProfile(req, res, next) {
    try {
      const lawyer = await lawyersService.getLawyerByUserId(req.user.id);
      return ApiResponse.success(res, { data: lawyer });
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req, res, next) {
    try {
      const lawyer = await lawyersService.updateLawyerStatus(req.params.id, req.body);
      return ApiResponse.success(res, { data: lawyer, message: 'Lawyer status updated' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new LawyersController();

