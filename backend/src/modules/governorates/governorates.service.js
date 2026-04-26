const prisma = require('../../config/database');
const { NotFoundError } = require('../../common/errors/AppError');
const { parsePagination, buildPaginationMeta } = require('../../common/helpers/pagination');

class GovernoratesService {
  async list(query) {
    const { skip, take, page, pageSize } = parsePagination(query);
    const where = {};
    if (query.search) { where.OR = [{ nameEn: { contains: query.search } }, { nameAr: { contains: query.search } }]; }
    if (query.countryId) where.countryId = query.countryId;
    if (query.isActive !== undefined) where.isActive = query.isActive === 'true';

    const [items, totalItems] = await Promise.all([
      prisma.governorate.findMany({ where, skip, take, orderBy: { sortOrder: 'asc' }, include: { country: { select: { id: true, nameEn: true, nameAr: true } } } }),
      prisma.governorate.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(totalItems, page, pageSize) };
  }

  async getById(id) {
    const item = await prisma.governorate.findUnique({ where: { id }, include: { country: true, areas: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } } } });
    if (!item) throw new NotFoundError('Governorate not found');
    return item;
  }

  async create(data) { return prisma.governorate.create({ data, include: { country: { select: { id: true, nameEn: true, nameAr: true } } } }); }
  async update(id, data) { await this.getById(id); return prisma.governorate.update({ where: { id }, data }); }
  async delete(id) { await this.getById(id); return prisma.governorate.delete({ where: { id } }); }
}

module.exports = new GovernoratesService();

