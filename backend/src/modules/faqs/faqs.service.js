const prisma = require('../../config/database');
const { NotFoundError } = require('../../common/errors/AppError');
const { parsePagination, buildPaginationMeta } = require('../../common/helpers/pagination');

class FaqsService {
  async list(query) {
    const { skip, take, page, pageSize } = parsePagination(query);
    const where = {};
    if (query.isActive !== undefined) where.isActive = query.isActive === 'true';
    if (query.category) where.category = query.category;
    if (query.search) { where.OR = [{ questionEn: { contains: query.search } }, { questionAr: { contains: query.search } }, { answerEn: { contains: query.search } }, { answerAr: { contains: query.search } }]; }

    const [items, totalItems] = await Promise.all([
      prisma.fAQ.findMany({ where, skip, take, orderBy: { sortOrder: 'asc' } }),
      prisma.fAQ.count({ where }),
    ]);
    return { faqs: items, meta: buildPaginationMeta(totalItems, page, pageSize) };
  }

  async listPublic() {
    return prisma.fAQ.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } });
  }

  async getById(id) {
    const item = await prisma.fAQ.findUnique({ where: { id } });
    if (!item) throw new NotFoundError('FAQ not found');
    return item;
  }

  async create(data) { return prisma.fAQ.create({ data }); }
  async update(id, data) { await this.getById(id); return prisma.fAQ.update({ where: { id }, data }); }
  async delete(id) { await this.getById(id); return prisma.fAQ.delete({ where: { id } }); }
}

module.exports = new FaqsService();

