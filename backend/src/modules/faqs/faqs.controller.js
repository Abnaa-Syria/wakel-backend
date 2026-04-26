const service = require('./faqs.service');
const ApiResponse = require('../../common/responses/ApiResponse');

class FaqsController {
  async list(req, res, next) { try { const { faqs, meta } = await service.list(req.query); return ApiResponse.paginated(res, { data: faqs, meta }); } catch (e) { next(e); } }
  async listPublic(req, res, next) { try { return ApiResponse.success(res, { data: await service.listPublic() }); } catch (e) { next(e); } }
  async getById(req, res, next) { try { return ApiResponse.success(res, { data: await service.getById(req.params.id) }); } catch (e) { next(e); } }
  async create(req, res, next) { try { return ApiResponse.created(res, { data: await service.create(req.body) }); } catch (e) { next(e); } }
  async update(req, res, next) { try { return ApiResponse.success(res, { data: await service.update(req.params.id, req.body), message: 'FAQ updated' }); } catch (e) { next(e); } }
  async delete(req, res, next) { try { await service.delete(req.params.id); return ApiResponse.success(res, { message: 'FAQ deleted' }); } catch (e) { next(e); } }
}

module.exports = new FaqsController();

