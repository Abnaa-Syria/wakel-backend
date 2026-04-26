const prisma = require('../../config/database');
const { NotFoundError } = require('../../common/errors/AppError');
const { parsePagination, buildPaginationMeta } = require('../../common/helpers/pagination');

class CountriesService {
  async list(query) {
    const { skip, take, page, pageSize } = parsePagination(query);
    const where = {};
    if (query.search) {
      where.OR = [
        { nameEn: { contains: query.search } },
        { nameAr: { contains: query.search } },
        { code: { contains: query.search } },
      ];
    }
    if (query.isActive !== undefined) where.isActive = query.isActive === 'true';

    const [items, totalItems] = await Promise.all([
      prisma.country.findMany({ where, skip, take, orderBy: { sortOrder: 'asc' } }),
      prisma.country.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(totalItems, page, pageSize) };
  }

  async getById(id) {
    const item = await prisma.country.findUnique({ where: { id }, include: { governorates: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } } } });
    if (!item) throw new NotFoundError('Country not found');
    return item;
  }

  async create(data) {
    return prisma.country.create({ data });
  }

  async update(id, data) {
    await this.getById(id);
    return prisma.country.update({ where: { id }, data });
  }

  async delete(id) {
    await this.getById(id);
    return prisma.country.delete({ where: { id } });
  }
}

module.exports = new CountriesService();

