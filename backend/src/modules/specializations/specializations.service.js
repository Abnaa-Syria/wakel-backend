const prisma = require('../../config/database');
const { NotFoundError } = require('../../common/errors/AppError');
const { parsePagination, buildPaginationMeta } = require('../../common/helpers/pagination');
const slugify = require('slugify');

class SpecializationsService {
  async list(query) {
    const { skip, take, page, pageSize } = parsePagination(query);
    const where = {};
    if (query.search) { where.OR = [{ nameEn: { contains: query.search } }, { nameAr: { contains: query.search } }]; }
    if (query.isActive !== undefined) where.isActive = query.isActive === 'true';

    const [items, totalItems] = await Promise.all([
      prisma.specialization.findMany({ where, skip, take, orderBy: { sortOrder: 'asc' } }),
      prisma.specialization.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(totalItems, page, pageSize) };
  }

  async getById(id) {
    const item = await prisma.specialization.findUnique({ where: { id } });
    if (!item) throw new NotFoundError('Specialization not found');
    return item;
  }

  async create(data) {
    data.slug = slugify(data.nameEn, { lower: true, strict: true });
    return prisma.specialization.create({ data });
  }

  async update(id, data) {
    await this.getById(id);
    if (data.nameEn) data.slug = slugify(data.nameEn, { lower: true, strict: true });
    return prisma.specialization.update({ where: { id }, data });
  }

  async delete(id) { await this.getById(id); return prisma.specialization.delete({ where: { id } }); }
}

module.exports = new SpecializationsService();

