const service = require('./lawyerCertificates.service');
const ApiResponse = require('../../common/responses/ApiResponse');

class LawyerCertificatesController {
  async list(req, res, next) { try { return ApiResponse.success(res, { data: await service.list(req.user.id) }); } catch (e) { next(e); } }
  async create(req, res, next) { try { return ApiResponse.created(res, { data: await service.create(req.user.id, req.body) }); } catch (e) { next(e); } }
  async update(req, res, next) { try { return ApiResponse.success(res, { data: await service.update(req.user.id, req.params.id, req.body), message: 'Certificate updated' }); } catch (e) { next(e); } }
  async delete(req, res, next) { try { await service.delete(req.user.id, req.params.id); return ApiResponse.success(res, { message: 'Certificate deleted' }); } catch (e) { next(e); } }
}

module.exports = new LawyerCertificatesController();

