const prisma = require('../../config/database');
const { NotFoundError } = require('../../common/errors/AppError');
const { parsePagination, buildPaginationMeta } = require('../../common/helpers/pagination');
const { parseSorting } = require('../../common/helpers/sorting');

class LawyersService {
  async listLawyers(query) {
    const { skip, take, page, pageSize } = parsePagination(query);
    const orderBy = parseSorting(query, ['createdAt', 'displayName', 'yearsOfExperience']);

    const where = {};
    if (query.search) {
      where.OR = [
        { displayName: { contains: query.search } },
        { firstName: { contains: query.search } },
        { lastName: { contains: query.search } },
        { user: { email: { contains: query.search } } },
      ];
    }
    if (query.onboardingStatus) where.onboardingStatus = query.onboardingStatus;
    if (query.verificationStatus) where.verificationStatus = query.verificationStatus;
    if (query.governorateId) where.governorateId = query.governorateId;
    if (query.areaId) where.areaId = query.areaId;
    if (query.isPubliclyVisible !== undefined) where.isPubliclyVisible = query.isPubliclyVisible === 'true';

    const [lawyers, totalItems] = await Promise.all([
      prisma.lawyerProfile.findMany({
        where,
        skip,
        take,
        orderBy,
        include: {
          user: { select: { id: true, email: true, phone: true, status: true, createdAt: true } },
          governorate: { select: { id: true, nameEn: true, nameAr: true } },
          area: { select: { id: true, nameEn: true, nameAr: true } },
          specializations: { include: { specialization: { select: { id: true, nameEn: true, nameAr: true } } } },
          ratingSummary: true,
          _count: { select: { requestApplications: true, reviews: true } },
        },
      }),
      prisma.lawyerProfile.count({ where }),
    ]);

    return { lawyers, meta: buildPaginationMeta(totalItems, page, pageSize) };
  }

  async getLawyerById(id) {
    const lawyer = await prisma.lawyerProfile.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, email: true, phone: true, status: true, emailVerified: true, createdAt: true } },
        governorate: true,
        area: true,
        country: true,
        specializations: { include: { specialization: true } },
        documents: true,
        education: { orderBy: { endYear: 'desc' } },
        experiences: { orderBy: { endYear: 'desc' } },
        certificates: { orderBy: { issueDate: 'desc' } },
        media: { orderBy: { sortOrder: 'asc' } },
        ratingSummary: true,
        subscriptions: { where: { status: 'ACTIVE' }, include: { plan: true }, take: 1 },
        _count: { select: { requestApplications: true, reviews: true } },
      },
    });

    if (!lawyer) throw new NotFoundError('Lawyer not found');
    return lawyer;
  }

  async getLawyerByUserId(userId) {
    const lawyer = await prisma.lawyerProfile.findUnique({
      where: { userId },
      include: {
        user: { select: { id: true, email: true, phone: true, status: true } },
        governorate: true,
        area: true,
        country: true,
        specializations: { include: { specialization: true } },
        documents: true,
        education: true,
        experiences: true,
        certificates: true,
        media: true,
        ratingSummary: true,
      },
    });

    if (!lawyer) throw new NotFoundError('Lawyer profile not found');
    return lawyer;
  }

  async updateLawyerStatus(id, data) {
    const lawyer = await prisma.lawyerProfile.findUnique({ where: { id } });
    if (!lawyer) throw new NotFoundError('Lawyer not found');

    const updateData = {};
    if (data.onboardingStatus) updateData.onboardingStatus = data.onboardingStatus;
    if (data.verificationStatus) updateData.verificationStatus = data.verificationStatus;
    if (data.isPubliclyVisible !== undefined) updateData.isPubliclyVisible = data.isPubliclyVisible;
    if (data.rejectionNotes) updateData.rejectionNotes = data.rejectionNotes;

    if (data.verificationStatus === 'VERIFIED') {
      updateData.approvedAt = new Date();
      updateData.isPubliclyVisible = true;
    }
    if (data.verificationStatus === 'REJECTED') {
      updateData.rejectedAt = new Date();
      updateData.isPubliclyVisible = false;
    }

    return prisma.lawyerProfile.update({
      where: { id },
      data: updateData,
      include: {
        user: { select: { id: true, email: true, role: true, status: true } },
      },
    });
  }
}

module.exports = new LawyersService();

