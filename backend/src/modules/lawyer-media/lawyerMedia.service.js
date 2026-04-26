const prisma = require('../../config/database');
const { NotFoundError } = require('../../common/errors/AppError');

class LawyerMediaService {
  async _getProfile(userId) { const p = await prisma.lawyerProfile.findUnique({ where: { userId } }); if (!p) throw new NotFoundError('Profile not found'); return p; }

  async list(userId) { const p = await this._getProfile(userId); return prisma.lawyerMedia.findMany({ where: { lawyerProfileId: p.id }, orderBy: { sortOrder: 'asc' } }); }

  async create(userId, data) {
    const p = await this._getProfile(userId);
    return prisma.lawyerMedia.create({ data: { lawyerProfileId: p.id, mediaType: data.mediaType, url: data.url, title: data.title, description: data.description, sortOrder: data.sortOrder || 0 } });
  }

  async update(userId, id, data) {
    const p = await this._getProfile(userId);
    const item = await prisma.lawyerMedia.findUnique({ where: { id } });
    if (!item || item.lawyerProfileId !== p.id) throw new NotFoundError('Media not found');
    return prisma.lawyerMedia.update({ where: { id }, data });
  }

  async delete(userId, id) {
    const p = await this._getProfile(userId);
    const item = await prisma.lawyerMedia.findUnique({ where: { id } });
    if (!item || item.lawyerProfileId !== p.id) throw new NotFoundError('Media not found');
    return prisma.lawyerMedia.delete({ where: { id } });
  }

  async updateProfileImage(userId, imageUrl) {
    return prisma.lawyerProfile.update({ where: { userId }, data: { profileImageUrl: imageUrl } });
  }
}

module.exports = new LawyerMediaService();

