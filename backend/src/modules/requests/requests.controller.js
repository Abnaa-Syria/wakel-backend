const service = require('./requests.service');
const ApiResponse = require('../../common/responses/ApiResponse');

class RequestsController {
  async createDraft(req, res, next) { try { return ApiResponse.created(res, { data: await service.createDraft(req.user.id, req.body) }); } catch (e) { next(e); } }
  async updateByStep(req, res, next) { try { return ApiResponse.success(res, { data: await service.updateByStep(req.user.id, req.params.id, parseInt(req.params.step, 10), req.body) }); } catch (e) { next(e); } }
  async publish(req, res, next) { try { return ApiResponse.success(res, { data: await service.publishRequest(req.user.id, req.params.id), message: 'Request published' }); } catch (e) { next(e); } }
  async listMine(req, res, next) { try { const { requests, meta } = await service.listMyRequests(req.user.id, req.query); return ApiResponse.paginated(res, { data: requests, meta }); } catch (e) { next(e); } }
  async getDetails(req, res, next) { try { return ApiResponse.success(res, { data: await service.getRequestDetails(req.user.id, req.params.id) }); } catch (e) { next(e); } }
  async cancel(req, res, next) { try { return ApiResponse.success(res, { data: await service.cancelRequest(req.user.id, req.params.id), message: 'Request cancelled' }); } catch (e) { next(e); } }

  // Lawyer endpoints
  async browseOpen(req, res, next) { try { const { requests, meta } = await service.browseOpenRequests(req.query); return ApiResponse.paginated(res, { data: requests, meta }); } catch (e) { next(e); } }
  async getOpenDetails(req, res, next) { try { return ApiResponse.success(res, { data: await service.getOpenRequestDetails(req.params.id) }); } catch (e) { next(e); } }

  // Admin
  async listAll(req, res, next) { try { const { requests, meta } = await service.listAllRequests(req.query); return ApiResponse.paginated(res, { data: requests, meta }); } catch (e) { next(e); } }
  async adminUpdateStatus(req, res, next) { try { return ApiResponse.success(res, { data: await service.adminUpdateStatus(req.params.id, req.body.status), message: 'Status updated' }); } catch (e) { next(e); } }
}

module.exports = new RequestsController();

