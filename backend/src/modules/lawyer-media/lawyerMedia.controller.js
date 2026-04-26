const service = require('./lawyerMedia.service');
const ApiResponse = require('../../common/responses/ApiResponse');
const { getFileUrl } = require('../../middlewares/upload');

class LawyerMediaController {
  async list(req, res, next) { try { return ApiResponse.success(res, { data: await service.list(req.user.id) }); } catch (e) { next(e); } }

  async create(req, res, next) {
    try {
      const url = req.file ? getFileUrl(req.file.path) : req.body.url;
      const item = await service.create(req.user.id, { ...req.body, url });
      return ApiResponse.created(res, { data: item });
    } catch (e) { next(e); }
  }

  async update(req, res, next) { try { return ApiResponse.success(res, { data: await service.update(req.user.id, req.params.id, req.body), message: 'Media updated' }); } catch (e) { next(e); } }
  async delete(req, res, next) { try { await service.delete(req.user.id, req.params.id); return ApiResponse.success(res, { message: 'Media deleted' }); } catch (e) { next(e); } }

  async uploadProfileImage(req, res, next) {
    try {
      const url = req.file ? getFileUrl(req.file.path) : req.body.url;
      const result = await service.updateProfileImage(req.user.id, url);
      return ApiResponse.success(res, { data: result, message: 'Profile image updated' });
    } catch (e) { next(e); }
  }
}

module.exports = new LawyerMediaController();

