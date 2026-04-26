const service = require('./plans.service');
const ApiResponse = require('../../common/responses/ApiResponse');

class PlansController {
  async list(req, res, next) { try { const { plans, meta } = await service.list(req.query); return ApiResponse.paginated(res, { data: plans, meta }); } catch (e) { next(e); } }
  async getById(req, res, next) { try { return ApiResponse.success(res, { data: await service.getById(req.params.id) }); } catch (e) { next(e); } }
  async create(req, res, next) { try { return ApiResponse.created(res, { data: await service.create(req.body) }); } catch (e) { next(e); } }
  async update(req, res, next) { try { return ApiResponse.success(res, { data: await service.update(req.params.id, req.body), message: 'Plan updated' }); } catch (e) { next(e); } }
  async delete(req, res, next) { try { await service.delete(req.params.id); return ApiResponse.success(res, { message: 'Plan deleted' }); } catch (e) { next(e); } }
  async listPublic(req, res, next) { try { return ApiResponse.success(res, { data: await service.listPublicPlans() }); } catch (e) { next(e); } }
}

module.exports = new PlansController();

