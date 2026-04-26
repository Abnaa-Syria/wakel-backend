const service = require('./messages.service');
const ApiResponse = require('../../common/responses/ApiResponse');

class MessagesController {
  async list(req, res, next) { try { const { messages, meta } = await service.listMessages(req.user.id, req.params.conversationId, req.query); return ApiResponse.paginated(res, { data: messages, meta }); } catch (e) { next(e); } }
  async send(req, res, next) { try { return ApiResponse.created(res, { data: await service.sendMessage(req.user.id, req.params.conversationId, req.body.content) }); } catch (e) { next(e); } }
  async markRead(req, res, next) { try { return ApiResponse.success(res, { data: await service.markAsRead(req.user.id, req.params.conversationId) }); } catch (e) { next(e); } }
}

module.exports = new MessagesController();

