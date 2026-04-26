const prisma = require('../../config/database');
const { NotFoundError } = require('../../common/errors/AppError');

class LawyerExperienceService {
  async _getProfile(userId) { const p = await prisma.lawyerProfile.findUnique({ where: { userId } }); if (!p) throw new NotFoundError('Profile not found'); return p; }

  async list(userId) { const p = await this._getProfile(userId); return prisma.lawyerExperience.findMany({ where: { lawyerProfileId: p.id }, orderBy: { endYear: 'desc' } }); }

  async create(userId, data) {
    const p = await this._getProfile(userId);
    return prisma.lawyerExperience.create({ data: { lawyerProfileId: p.id, title: data.title, organization: data.organization, description: data.description, startYear: data.startYear, endYear: data.endYear, isCurrent: data.isCurrent || false } });
  }

  async update(userId, id, data) {
    const p = await this._getProfile(userId);
    const item = await prisma.lawyerExperience.findUnique({ where: { id } });
    if (!item || item.lawyerProfileId !== p.id) throw new NotFoundError('Experience not found');
    return prisma.lawyerExperience.update({ where: { id }, data });
  }

  async delete(userId, id) {
    const p = await this._getProfile(userId);
    const item = await prisma.lawyerExperience.findUnique({ where: { id } });
    if (!item || item.lawyerProfileId !== p.id) throw new NotFoundError('Experience not found');
    return prisma.lawyerExperience.delete({ where: { id } });
  }
}

module.exports = new LawyerExperienceService();

