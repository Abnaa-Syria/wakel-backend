const prisma = require('../../config/database');
const { parsePagination, buildPaginationMeta } = require('../../common/helpers/pagination');

class AdminActionLogsService {
  async list(query) {
    const { skip, take, page, pageSize } = parsePagination(query);
    const where = {};

    if (query.adminId) where.adminId = query.adminId;
    if (query.entity) where.entity = query.entity;
    if (query.action) where.action = query.action;
    if (query.search) {
      where.OR = [
        { entity: { contains: query.search } },
        { action: { contains: query.search } },
        { entityId: { contains: query.search } },
      ];
    }

    if (query.dateFrom || query.dateTo) {
      where.createdAt = {};
      if (query.dateFrom) where.createdAt.gte = new Date(query.dateFrom);
      if (query.dateTo) where.createdAt.lte = new Date(query.dateTo);
    }

    const [logs, totalItems] = await Promise.all([
      prisma.adminActionLog.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: { admin: { select: { id: true, email: true, role: true } } },
      }),
      prisma.adminActionLog.count({ where }),
    ]);

    return { logs, meta: buildPaginationMeta(totalItems, page, pageSize) };
  }

  async getDistinctEntities() {
    const entities = await prisma.adminActionLog.findMany({
      distinct: ['entity'],
      select: { entity: true },
      orderBy: { entity: 'asc' },
    });
    return entities.map((e) => e.entity);
  }

  async getDistinctActions() {
    const actions = await prisma.adminActionLog.findMany({
      distinct: ['action'],
      select: { action: true },
      orderBy: { action: 'asc' },
    });
    return actions.map((a) => a.action);
  }
}

module.exports = new AdminActionLogsService();

