const prisma = require('../../config/database');
const { NotFoundError } = require('../../common/errors/AppError');
const { parsePagination, buildPaginationMeta } = require('../../common/helpers/pagination');
const { parseSorting } = require('../../common/helpers/sorting');
const { buildWhereClause } = require('../../common/helpers/filtering');

class ClientsService {
  async listClients(query) {
    const { skip, take, page, pageSize } = parsePagination(query);
    const orderBy = parseSorting(query, ['createdAt', 'displayName']);

    const where = {};
    if (query.search) {
      where.OR = [
        { displayName: { contains: query.search } },
        { firstName: { contains: query.search } },
        { lastName: { contains: query.search } },
        { user: { email: { contains: query.search } } },
      ];
    }
    if (query.governorateId) where.governorateId = query.governorateId;
    if (query.areaId) where.areaId = query.areaId;

    const [clients, totalItems] = await Promise.all([
      prisma.clientProfile.findMany({
        where,
        skip,
        take,
        orderBy,
        include: {
          user: { select: { id: true, email: true, phone: true, status: true, createdAt: true } },
          governorate: { select: { id: true, nameEn: true, nameAr: true } },
          area: { select: { id: true, nameEn: true, nameAr: true } },
        },
      }),
      prisma.clientProfile.count({ where }),
    ]);

    return { clients, meta: buildPaginationMeta(totalItems, page, pageSize) };
  }

  async getClientById(id) {
    const client = await prisma.clientProfile.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, email: true, phone: true, status: true, emailVerified: true, phoneVerified: true, createdAt: true } },
        governorate: true,
        area: true,
        legalRequests: { take: 10, orderBy: { createdAt: 'desc' } },
        reviews: { take: 10, orderBy: { createdAt: 'desc' } },
      },
    });

    if (!client) throw new NotFoundError('Client not found');
    return client;
  }

  async getClientByUserId(userId) {
    const client = await prisma.clientProfile.findUnique({
      where: { userId },
      include: {
        user: { select: { id: true, email: true, phone: true, status: true } },
        governorate: true,
        area: true,
      },
    });

    if (!client) throw new NotFoundError('Client profile not found');
    return client;
  }

  async updateClientProfile(userId, data) {
    const client = await prisma.clientProfile.findUnique({ where: { userId } });
    if (!client) throw new NotFoundError('Client profile not found');

    return prisma.clientProfile.update({
      where: { userId },
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        displayName: data.firstName && data.lastName ? `${data.firstName} ${data.lastName}` : data.displayName,
        avatarUrl: data.avatarUrl,
        governorateId: data.governorateId,
        areaId: data.areaId,
      },
      include: {
        user: { select: { id: true, email: true, phone: true } },
        governorate: true,
        area: true,
      },
    });
  }
}

module.exports = new ClientsService();

