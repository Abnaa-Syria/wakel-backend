const service = require('./conversations.service');
const ApiResponse = require('../../common/responses/ApiResponse');

class ConversationsController {
  async list(req, res, next) { try { const { conversations, meta } = await service.listConversations(req.user.id, req.query); return ApiResponse.paginated(res, { data: conversations, meta }); } catch (e) { next(e); } }
  async get(req, res, next) { try { return ApiResponse.success(res, { data: await service.getConversation(req.user.id, req.params.id) }); } catch (e) { next(e); } }
  async create(req, res, next) { try { return ApiResponse.created(res, { data: await service.createConversation(req.user.id, req.body.participantUserId, req.body.legalRequestId) }); } catch (e) { next(e); } }
  async unreadCount(req, res, next) { try { return ApiResponse.success(res, { data: await service.getUnreadCount(req.user.id) }); } catch (e) { next(e); } }
}

module.exports = new ConversationsController();

