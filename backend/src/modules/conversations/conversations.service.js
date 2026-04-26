const prisma = require('../../config/database');
const { NotFoundError, ForbiddenError } = require('../../common/errors/AppError');
const { parsePagination, buildPaginationMeta } = require('../../common/helpers/pagination');

class ConversationsService {
  async listConversations(userId, query) {
    const { skip, take, page, pageSize } = parsePagination(query);

    const where = {
      participants: { some: { userId } },
    };

    const [conversations, totalItems] = await Promise.all([
      prisma.conversation.findMany({
        where, skip, take, orderBy: { lastMessageAt: 'desc' },
        include: {
          participants: {
            include: {
              user: { select: { id: true, email: true, role: true, clientProfile: { select: { displayName: true, avatarUrl: true } }, lawyerProfile: { select: { displayName: true, profileImageUrl: true } } } },
            },
          },
          messages: { take: 1, orderBy: { createdAt: 'desc' }, select: { id: true, content: true, createdAt: true, senderId: true, isRead: true } },
          legalRequest: { select: { id: true, title: true, requestType: true } },
        },
      }),
      prisma.conversation.count({ where }),
    ]);

    // Calculate unread count per conversation
    const enriched = await Promise.all(
      conversations.map(async (conv) => {
        const unreadCount = await prisma.message.count({
          where: { conversationId: conv.id, senderId: { not: userId }, isRead: false },
        });
        return { ...conv, unreadCount };
      })
    );

    return { conversations: enriched, meta: buildPaginationMeta(totalItems, page, pageSize) };
  }

  async getConversation(userId, conversationId) {
    const conv = await prisma.conversation.findUnique({
      where: { id: conversationId },
      include: {
        participants: {
          include: { user: { select: { id: true, email: true, role: true, clientProfile: { select: { displayName: true, avatarUrl: true } }, lawyerProfile: { select: { displayName: true, profileImageUrl: true } } } } },
        },
        legalRequest: { select: { id: true, title: true, requestType: true } },
      },
    });

    if (!conv) throw new NotFoundError('Conversation not found');

    const isParticipant = conv.participants.some((p) => p.userId === userId);
    if (!isParticipant) throw new ForbiddenError('You are not a participant of this conversation');

    return conv;
  }

  async createConversation(userId, participantUserId, legalRequestId = null) {
    // Check if conversation already exists
    const existing = await prisma.conversation.findFirst({
      where: {
        AND: [
          { participants: { some: { userId } } },
          { participants: { some: { userId: participantUserId } } },
          legalRequestId ? { legalRequestId } : {},
        ],
      },
    });

    if (existing) return existing;

    return prisma.conversation.create({
      data: {
        legalRequestId,
        participants: {
          create: [
            { userId },
            { userId: participantUserId },
          ],
        },
      },
      include: { participants: { include: { user: { select: { id: true, email: true, role: true } } } } },
    });
  }

  async getUnreadCount(userId) {
    const count = await prisma.message.count({
      where: {
        senderId: { not: userId },
        isRead: false,
        conversation: { participants: { some: { userId } } },
      },
    });
    return { unreadCount: count };
  }
}

module.exports = new ConversationsService();

