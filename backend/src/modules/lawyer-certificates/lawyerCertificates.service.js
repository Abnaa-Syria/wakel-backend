const prisma = require('../../config/database');
const { NotFoundError } = require('../../common/errors/AppError');

class LawyerCertificatesService {
  async _getProfile(userId) { const p = await prisma.lawyerProfile.findUnique({ where: { userId } }); if (!p) throw new NotFoundError('Profile not found'); return p; }

  async list(userId) { const p = await this._getProfile(userId); return prisma.lawyerCertificate.findMany({ where: { lawyerProfileId: p.id }, orderBy: { issueDate: 'desc' } }); }

  async create(userId, data) {
    const p = await this._getProfile(userId);
    return prisma.lawyerCertificate.create({ data: { lawyerProfileId: p.id, title: data.title, issuingBody: data.issuingBody, issueDate: data.issueDate ? new Date(data.issueDate) : null, expiryDate: data.expiryDate ? new Date(data.expiryDate) : null, certificateUrl: data.certificateUrl, description: data.description } });
  }

  async update(userId, id, data) {
    const p = await this._getProfile(userId);
    const item = await prisma.lawyerCertificate.findUnique({ where: { id } });
    if (!item || item.lawyerProfileId !== p.id) throw new NotFoundError('Certificate not found');
    if (data.issueDate) data.issueDate = new Date(data.issueDate);
    if (data.expiryDate) data.expiryDate = new Date(data.expiryDate);
    return prisma.lawyerCertificate.update({ where: { id }, data });
  }

  async delete(userId, id) {
    const p = await this._getProfile(userId);
    const item = await prisma.lawyerCertificate.findUnique({ where: { id } });
    if (!item || item.lawyerProfileId !== p.id) throw new NotFoundError('Certificate not found');
    return prisma.lawyerCertificate.delete({ where: { id } });
  }
}

module.exports = new LawyerCertificatesService();

