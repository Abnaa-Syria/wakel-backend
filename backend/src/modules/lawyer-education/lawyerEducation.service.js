const prisma = require('../../config/database');
const { NotFoundError } = require('../../common/errors/AppError');

class LawyerEducationService {
  async _getProfile(userId) {
    const p = await prisma.lawyerProfile.findUnique({ where: { userId } });
    if (!p) throw new NotFoundError('Lawyer profile not found');
    return p;
  }

  async list(userId) {
    const profile = await this._getProfile(userId);
    return prisma.lawyerEducation.findMany({ where: { lawyerProfileId: profile.id }, orderBy: { endYear: 'desc' } });
  }

  async create(userId, data) {
    const profile = await this._getProfile(userId);
    return prisma.lawyerEducation.create({
      data: { lawyerProfileId: profile.id, universityName: data.universityName, degree: data.degree, fieldOfStudy: data.fieldOfStudy, startYear: data.startYear, endYear: data.endYear, description: data.description },
    });
  }

  async update(userId, id, data) {
    const profile = await this._getProfile(userId);
    const item = await prisma.lawyerEducation.findUnique({ where: { id } });
    if (!item || item.lawyerProfileId !== profile.id) throw new NotFoundError('Education record not found');
    return prisma.lawyerEducation.update({ where: { id }, data });
  }

  async delete(userId, id) {
    const profile = await this._getProfile(userId);
    const item = await prisma.lawyerEducation.findUnique({ where: { id } });
    if (!item || item.lawyerProfileId !== profile.id) throw new NotFoundError('Education record not found');
    return prisma.lawyerEducation.delete({ where: { id } });
  }
}

module.exports = new LawyerEducationService();

