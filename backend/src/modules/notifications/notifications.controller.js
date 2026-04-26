const service = require('./notifications.service');
const ApiResponse = require('../../common/responses/ApiResponse');

class NotificationsController {
  async list(req, res, next) { try { const { notifications, meta } = await service.listNotifications(req.user.id, req.query); return ApiResponse.paginated(res, { data: notifications, meta }); } catch (e) { next(e); } }
  async markAsRead(req, res, next) { try { return ApiResponse.success(res, { data: await service.markAsRead(req.user.id, req.params.id) }); } catch (e) { next(e); } }
  async markAllAsRead(req, res, next) { try { return ApiResponse.success(res, { data: await service.markAllAsRead(req.user.id) }); } catch (e) { next(e); } }
  async broadcast(req, res, next) { try { const result = await service.broadcastNotification(req.body.type || 'ADMIN_BROADCAST', req.body.title, req.body.body, req.body.data); return ApiResponse.success(res, { data: result, message: 'Broadcast sent' }); } catch (e) { next(e); } }
}

module.exports = new NotificationsController();

