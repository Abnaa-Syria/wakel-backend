const service = require('./lawyerExperience.service');
const ApiResponse = require('../../common/responses/ApiResponse');

class LawyerExperienceController {
  async list(req, res, next) { try { return ApiResponse.success(res, { data: await service.list(req.user.id) }); } catch (e) { next(e); } }
  async create(req, res, next) { try { return ApiResponse.created(res, { data: await service.create(req.user.id, req.body) }); } catch (e) { next(e); } }
  async update(req, res, next) { try { return ApiResponse.success(res, { data: await service.update(req.user.id, req.params.id, req.body), message: 'Experience updated' }); } catch (e) { next(e); } }
  async delete(req, res, next) { try { await service.delete(req.user.id, req.params.id); return ApiResponse.success(res, { message: 'Experience deleted' }); } catch (e) { next(e); } }
}

module.exports = new LawyerExperienceController();

