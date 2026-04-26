const service = require('./reviews.service');
const ApiResponse = require('../../common/responses/ApiResponse');

class ReviewsController {
  async create(req, res, next) { try { return ApiResponse.created(res, { data: await service.createReview(req.user.id, req.body) }); } catch (e) { next(e); } }
  async getLawyerReviews(req, res, next) { try { const { reviews, meta } = await service.getLawyerReviews(req.params.lawyerProfileId, req.query); return ApiResponse.paginated(res, { data: reviews, meta }); } catch (e) { next(e); } }
  async getMyReviews(req, res, next) { try { const { reviews, meta } = await service.getMyReviews(req.user.id, req.query); return ApiResponse.paginated(res, { data: reviews, meta }); } catch (e) { next(e); } }
  async listAll(req, res, next) { try { const { reviews, meta } = await service.listAllReviews(req.query); return ApiResponse.paginated(res, { data: reviews, meta }); } catch (e) { next(e); } }
  async moderate(req, res, next) { try { return ApiResponse.success(res, { data: await service.moderateReview(req.params.id, req.body.moderationStatus, req.body.moderationNote), message: 'Review moderated' }); } catch (e) { next(e); } }
  async delete(req, res, next) { try { return ApiResponse.success(res, { data: await service.deleteReview(req.params.id) }); } catch (e) { next(e); } }
}

module.exports = new ReviewsController();

