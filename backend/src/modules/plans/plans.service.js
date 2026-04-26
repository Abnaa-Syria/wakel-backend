const prisma = require('../../config/database');
const { NotFoundError } = require('../../common/errors/AppError');
const { parsePagination, buildPaginationMeta } = require('../../common/helpers/pagination');

class PlansService {
  async list(query) {
    const { skip, take, page, pageSize } = parsePagination(query);
    const where = {};
    if (query.isActive !== undefined) where.isActive = query.isActive === 'true';
    if (query.cycle) where.cycle = query.cycle;

    const [items, totalItems] = await Promise.all([
      prisma.plan.findMany({ where, skip, take, orderBy: { sortOrder: 'asc' }, include: { features: { orderBy: { sortOrder: 'asc' } }, _count: { select: { subscriptions: true } } } }),
      prisma.plan.count({ where }),
    ]);
    return { plans: items, meta: buildPaginationMeta(totalItems, page, pageSize) };
  }

  async getById(id) {
    const item = await prisma.plan.findUnique({ where: { id }, include: { features: { orderBy: { sortOrder: 'asc' } }, subscriptions: { take: 10, orderBy: { createdAt: 'desc' }, include: { lawyerProfile: { select: { id: true, displayName: true } } } } } });
    if (!item) throw new NotFoundError('Plan not found');
    return item;
  }

  async create(data) {
    const { features, ...planData } = data;
    return prisma.plan.create({
      data: { ...planData, features: features ? { create: features } : undefined },
      include: { features: true },
    });
  }

  async update(id, data) {
    await this.getById(id);
    const { features, ...planData } = data;
    const updated = await prisma.plan.update({ where: { id }, data: planData });

    if (features) {
      await prisma.planFeature.deleteMany({ where: { planId: id } });
      await prisma.planFeature.createMany({ data: features.map((f) => ({ ...f, planId: id })) });
    }

    return this.getById(id);
  }

  async delete(id) { await this.getById(id); return prisma.plan.delete({ where: { id } }); }

  async listPublicPlans() {
    return prisma.plan.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' }, include: { features: { where: { isIncluded: true }, orderBy: { sortOrder: 'asc' } } } });
  }
}

module.exports = new PlansService();

