const prisma = require('../../config/database');
const { NotFoundError, ForbiddenError } = require('../../common/errors/AppError');

class LawyerDocumentsService {
  async getDocuments(userId) {
    const profile = await this._getProfile(userId);
    return prisma.lawyerDocument.findMany({ where: { lawyerProfileId: profile.id }, orderBy: { createdAt: 'desc' } });
  }

  async addDocument(userId, data) {
    const profile = await this._getProfile(userId);
    return prisma.lawyerDocument.create({
      data: { lawyerProfileId: profile.id, documentType: data.documentType, fileUrl: data.fileUrl, fileName: data.fileName, fileSize: data.fileSize, mimeType: data.mimeType, notes: data.notes },
    });
  }

  async deleteDocument(userId, documentId) {
    const profile = await this._getProfile(userId);
    const doc = await prisma.lawyerDocument.findUnique({ where: { id: documentId } });
    if (!doc || doc.lawyerProfileId !== profile.id) throw new NotFoundError('Document not found');
    return prisma.lawyerDocument.delete({ where: { id: documentId } });
  }

  async getDocumentsByProfileId(profileId) {
    return prisma.lawyerDocument.findMany({ where: { lawyerProfileId: profileId }, orderBy: { createdAt: 'desc' } });
  }

  async _getProfile(userId) {
    const p = await prisma.lawyerProfile.findUnique({ where: { userId } });
    if (!p) throw new NotFoundError('Lawyer profile not found');
    return p;
  }
}

module.exports = new LawyerDocumentsService();

