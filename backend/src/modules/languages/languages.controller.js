const service = require('./languages.service');
const ApiResponse = require('../../common/responses/ApiResponse');

class LanguagesController {
  async list(req, res, next) { try { const { items, meta } = await service.list(req.query); return ApiResponse.paginated(res, { data: items, meta }); } catch (e) { next(e); } }
  async getById(req, res, next) { try { const item = await service.getById(req.params.id); return ApiResponse.success(res, { data: item }); } catch (e) { next(e); } }
  async create(req, res, next) { try { const item = await service.create(req.body); return ApiResponse.created(res, { data: item }); } catch (e) { next(e); } }
  async update(req, res, next) { try { const item = await service.update(req.params.id, req.body); return ApiResponse.success(res, { data: item, message: 'Language updated' }); } catch (e) { next(e); } }
  async delete(req, res, next) { try { await service.delete(req.params.id); return ApiResponse.success(res, { message: 'Language deleted' }); } catch (e) { next(e); } }
}

module.exports = new LanguagesController();

