const prisma = require('../../config/database');
const { NotFoundError, ForbiddenError } = require('../../common/errors/AppError');
const { parsePagination, buildPaginationMeta } = require('../../common/helpers/pagination');

class MessagesService {
  async listMessages(userId, conversationId, query) {
    // Verify participant
    const participant = await prisma.conversationParticipant.findFirst({
      where: { conversationId, userId },
    });
    if (!participant) throw new ForbiddenError('Not a participant');

    const { skip, take, page, pageSize } = parsePagination(query);
    const [messages, totalItems] = await Promise.all([
      prisma.message.findMany({
        where: { conversationId },
        skip, take, orderBy: { createdAt: 'desc' },
        include: {
          sender: { select: { id: true, email: true, role: true, clientProfile: { select: { displayName: true, avatarUrl: true } }, lawyerProfile: { select: { displayName: true, profileImageUrl: true } } } },
          attachments: true,
        },
      }),
      prisma.message.count({ where: { conversationId } }),
    ]);

    return { messages, meta: buildPaginationMeta(totalItems, page, pageSize) };
  }

  async sendMessage(userId, conversationId, content) {
    const participant = await prisma.conversationParticipant.findFirst({
      where: { conversationId, userId },
    });
    if (!participant) throw new ForbiddenError('Not a participant');

    const message = await prisma.message.create({
      data: { conversationId, senderId: userId, content },
      include: {
        sender: { select: { id: true, email: true, role: true } },
        attachments: true,
      },
    });

    // Update conversation lastMessageAt
    await prisma.conversation.update({
      where: { id: conversationId },
      data: { lastMessageAt: new Date() },
    });

    return message;
  }

  async markAsRead(userId, conversationId) {
    await prisma.message.updateMany({
      where: { conversationId, senderId: { not: userId }, isRead: false },
      data: { isRead: true },
    });

    // Update participant lastReadAt
    await prisma.conversationParticipant.updateMany({
      where: { conversationId, userId },
      data: { lastReadAt: new Date() },
    });

    return { message: 'Messages marked as read' };
  }
}

module.exports = new MessagesService();

