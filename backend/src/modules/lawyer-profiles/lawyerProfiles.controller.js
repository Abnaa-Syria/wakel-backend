const service = require('./lawyerProfiles.service');
const ApiResponse = require('../../common/responses/ApiResponse');

class LawyerProfilesController {
  async getOwn(req, res, next) {
    try { return ApiResponse.success(res, { data: await service.getOwnProfile(req.user.id) }); }
    catch (e) { next(e); }
  }

  async getPublic(req, res, next) {
    try { return ApiResponse.success(res, { data: await service.getPublicProfile(req.params.idOrSlug) }); }
    catch (e) { next(e); }
  }

  async updateProfile(req, res, next) {
    try { return ApiResponse.success(res, { data: await service.updateProfile(req.user.id, req.body), message: 'Profile updated' }); }
    catch (e) { next(e); }
  }

  async updateVisibility(req, res, next) {
    try { return ApiResponse.success(res, { data: await service.updateVisibilitySettings(req.user.id, req.body), message: 'Visibility settings updated' }); }
    catch (e) { next(e); }
  }

  async listPublic(req, res, next) {
    try { const { lawyers, meta } = await service.listPublicLawyers(req.query); return ApiResponse.paginated(res, { data: lawyers, meta }); }
    catch (e) { next(e); }
  }
}

module.exports = new LawyerProfilesController();

