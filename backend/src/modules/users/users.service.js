const prisma = require('../../config/database');
const { NotFoundError } = require('../../common/errors/AppError');
const { parsePagination, buildPaginationMeta } = require('../../common/helpers/pagination');
const { parseSorting } = require('../../common/helpers/sorting');
const { buildWhereClause } = require('../../common/helpers/filtering');

class UsersService {
  async listUsers(query) {
    const { skip, take, page, pageSize } = parsePagination(query);
    const orderBy = parseSorting(query, ['createdAt', 'email', 'role', 'status']);

    const filterConfig = {
      role: { field: 'role', type: 'exact' },
      status: { field: 'status', type: 'exact' },
      search: { field: 'email', type: 'contains' },
    };

    const where = {
      ...buildWhereClause(query, filterConfig),
      deletedAt: null,
    };

    const [users, totalItems] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take,
        orderBy,
        select: {
          id: true,
          email: true,
          phone: true,
          role: true,
          status: true,
          emailVerified: true,
          phoneVerified: true,
          lastLoginAt: true,
          createdAt: true,
          clientProfile: { select: { id: true, firstName: true, lastName: true, displayName: true, avatarUrl: true } },
          lawyerProfile: { select: { id: true, firstName: true, lastName: true, displayName: true, profileImageUrl: true, verificationStatus: true } },
        },
      }),
      prisma.user.count({ where }),
    ]);

    return { users, meta: buildPaginationMeta(totalItems, page, pageSize) };
  }

  async getUserById(id) {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        emailVerified: true,
        phoneVerified: true,
        lastLoginAt: true,
        countryId: true,
        languageId: true,
        createdAt: true,
        updatedAt: true,
        clientProfile: true,
        lawyerProfile: {
          include: {
            specializations: { include: { specialization: true } },
            documents: true,
            education: true,
            experiences: true,
            certificates: true,
            media: true,
            ratingSummary: true,
          },
        },
        country: true,
        language: true,
      },
    });

    if (!user || user.deletedAt) {
      throw new NotFoundError('User not found');
    }

    return user;
  }

  async updateUserStatus(id, status) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundError('User not found');

    return prisma.user.update({
      where: { id },
      data: { status },
      select: { id: true, email: true, role: true, status: true },
    });
  }

  async softDeleteUser(id) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundError('User not found');

    return prisma.user.update({
      where: { id },
      data: { deletedAt: new Date(), status: 'INACTIVE' },
    });
  }
}

module.exports = new UsersService();

