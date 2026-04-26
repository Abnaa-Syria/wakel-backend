const service = require('./requestApplications.service');
const ApiResponse = require('../../common/responses/ApiResponse');

class RequestApplicationsController {
  async submit(req, res, next) { try { return ApiResponse.created(res, { data: await service.submitApplication(req.user.id, req.body), message: 'Application submitted' }); } catch (e) { next(e); } }
  async withdraw(req, res, next) { try { return ApiResponse.success(res, { data: await service.withdrawApplication(req.user.id, req.params.id), message: 'Application withdrawn' }); } catch (e) { next(e); } }
  async listMine(req, res, next) { try { const { applications, meta } = await service.listMyApplications(req.user.id, req.query); return ApiResponse.paginated(res, { data: applications, meta }); } catch (e) { next(e); } }
  async accept(req, res, next) { try { return ApiResponse.success(res, { data: await service.acceptApplication(req.user.id, req.params.id), message: 'Application accepted' }); } catch (e) { next(e); } }
  async reject(req, res, next) { try { return ApiResponse.success(res, { data: await service.rejectApplication(req.user.id, req.params.id), message: 'Application rejected' }); } catch (e) { next(e); } }
  async listAll(req, res, next) { try { const { applications, meta } = await service.listAll(req.query); return ApiResponse.paginated(res, { data: applications, meta }); } catch (e) { next(e); } }
  async hide(req, res, next) { try { return ApiResponse.success(res, { data: await service.hideRequest(req.user.id, req.params.id) }); } catch (e) { next(e); } }
}

module.exports = new RequestApplicationsController();

