const prisma = require('../../config/database');
const { NotFoundError } = require('../../common/errors/AppError');
const { parsePagination, buildPaginationMeta } = require('../../common/helpers/pagination');

class AreasService {
  async list(query) {
    const { skip, take, page, pageSize } = parsePagination(query);
    const where = {};
    if (query.search) { where.OR = [{ nameEn: { contains: query.search } }, { nameAr: { contains: query.search } }]; }
    if (query.governorateId) where.governorateId = query.governorateId;
    if (query.isActive !== undefined) where.isActive = query.isActive === 'true';

    const [items, totalItems] = await Promise.all([
      prisma.area.findMany({ where, skip, take, orderBy: { sortOrder: 'asc' }, include: { governorate: { select: { id: true, nameEn: true, nameAr: true } } } }),
      prisma.area.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(totalItems, page, pageSize) };
  }

  async getById(id) {
    const item = await prisma.area.findUnique({ where: { id }, include: { governorate: true } });
    if (!item) throw new NotFoundError('Area not found');
    return item;
  }

  async create(data) { return prisma.area.create({ data, include: { governorate: { select: { id: true, nameEn: true, nameAr: true } } } }); }
  async update(id, data) { await this.getById(id); return prisma.area.update({ where: { id }, data }); }
  async delete(id) { await this.getById(id); return prisma.area.delete({ where: { id } }); }
}

module.exports = new AreasService();

