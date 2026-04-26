const prisma = require('../../config/database');
const { NotFoundError } = require('../../common/errors/AppError');
const { parsePagination, buildPaginationMeta } = require('../../common/helpers/pagination');

class LanguagesService {
  async list(query) {
    const { skip, take, page, pageSize } = parsePagination(query);
    const where = {};
    if (query.search) {
      where.OR = [{ nameEn: { contains: query.search } }, { nameAr: { contains: query.search } }];
    }
    if (query.isActive !== undefined) where.isActive = query.isActive === 'true';

    const [items, totalItems] = await Promise.all([
      prisma.language.findMany({ where, skip, take, orderBy: { sortOrder: 'asc' } }),
      prisma.language.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(totalItems, page, pageSize) };
  }

  async getById(id) {
    const item = await prisma.language.findUnique({ where: { id } });
    if (!item) throw new NotFoundError('Language not found');
    return item;
  }

  async create(data) { return prisma.language.create({ data }); }
  async update(id, data) { await this.getById(id); return prisma.language.update({ where: { id }, data }); }
  async delete(id) { await this.getById(id); return prisma.language.delete({ where: { id } }); }
}

module.exports = new LanguagesService();

