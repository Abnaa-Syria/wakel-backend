const service = require('./subscriptions.service');
const ApiResponse = require('../../common/responses/ApiResponse');

class SubscriptionsController {
  async getCurrent(req, res, next) { try { return ApiResponse.success(res, { data: await service.getCurrentSubscription(req.user.id) }); } catch (e) { next(e); } }
  async subscribe(req, res, next) { try { return ApiResponse.created(res, { data: await service.subscribe(req.user.id, req.body.planId), message: 'Subscribed successfully' }); } catch (e) { next(e); } }
  async cancel(req, res, next) { try { return ApiResponse.success(res, { data: await service.cancelSubscription(req.user.id), message: 'Subscription cancelled' }); } catch (e) { next(e); } }
  async history(req, res, next) { try { return ApiResponse.success(res, { data: await service.getSubscriptionHistory(req.user.id) }); } catch (e) { next(e); } }
  async listAll(req, res, next) { try { const { subscriptions, meta } = await service.listAll(req.query); return ApiResponse.paginated(res, { data: subscriptions, meta }); } catch (e) { next(e); } }
}

module.exports = new SubscriptionsController();

