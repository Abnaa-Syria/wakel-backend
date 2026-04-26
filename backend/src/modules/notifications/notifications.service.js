const prisma = require('../../config/database');
const { parsePagination, buildPaginationMeta } = require('../../common/helpers/pagination');

class NotificationsService {
  async listNotifications(userId, query) {
    const { skip, take, page, pageSize } = parsePagination(query);
    const where = { userId };
    if (query.isRead !== undefined) where.isRead = query.isRead === 'true';

    const [notifications, totalItems] = await Promise.all([
      prisma.notification.findMany({ where, skip, take, orderBy: { createdAt: 'desc' } }),
      prisma.notification.count({ where }),
    ]);

    const unreadCount = await prisma.notification.count({ where: { userId, isRead: false } });

    return { notifications, meta: { ...buildPaginationMeta(totalItems, page, pageSize), unreadCount } };
  }

  async markAsRead(userId, notificationId) {
    return prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async markAllAsRead(userId) {
    await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
    return { message: 'All notifications marked as read' };
  }

  async createNotification(userId, type, title, body, data = null) {
    return prisma.notification.create({
      data: { userId, type, title, body, data },
    });
  }

  async broadcastNotification(type, title, body, data = null) {
    const users = await prisma.user.findMany({
      where: { status: 'ACTIVE', deletedAt: null },
      select: { id: true },
    });

    const notifications = users.map((u) => ({
      userId: u.id, type, title, body, data,
    }));

    return prisma.notification.createMany({ data: notifications });
  }
}

module.exports = new NotificationsService();

