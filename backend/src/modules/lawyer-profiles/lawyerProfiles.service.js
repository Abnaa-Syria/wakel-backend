const prisma = require('../../config/database');
const { NotFoundError } = require('../../common/errors/AppError');
const { generateUniqueSlug } = require('../../common/helpers/slug');

class LawyerProfilesService {
  async getOwnProfile(userId) {
    const profile = await prisma.lawyerProfile.findUnique({
      where: { userId },
      include: {
        user: { select: { id: true, email: true, phone: true, status: true } },
        specializations: { include: { specialization: true } },
        documents: true,
        education: { orderBy: { endYear: 'desc' } },
        experiences: { orderBy: { endYear: 'desc' } },
        certificates: { orderBy: { issueDate: 'desc' } },
        media: { orderBy: { sortOrder: 'asc' } },
        governorate: true,
        area: true,
        country: true,
        ratingSummary: true,
        _count: { select: { reviews: true, requestApplications: true } },
      },
    });
    if (!profile) throw new NotFoundError('Lawyer profile not found');
    return profile;
  }

  async getPublicProfile(idOrSlug) {
    let profile;
    // Try UUID first, then slug
    profile = await prisma.lawyerProfile.findUnique({
      where: { id: idOrSlug },
      include: this._publicIncludes(),
    });

    if (!profile) {
      profile = await prisma.lawyerProfile.findUnique({
        where: { profileSlug: idOrSlug },
        include: this._publicIncludes(),
      });
    }

    if (!profile || !profile.isPubliclyVisible) {
      throw new NotFoundError('Lawyer profile not found');
    }

    return this._applyVisibility(profile);
  }

  async updateProfile(userId, data) {
    const profile = await prisma.lawyerProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundError('Lawyer profile not found');

    if (data.displayName && !profile.profileSlug) {
      data.profileSlug = await generateUniqueSlug(data.displayName);
    }

    return prisma.lawyerProfile.update({
      where: { userId },
      data: {
        displayName: data.displayName,
        professionalTitle: data.professionalTitle,
        bio: data.bio,
        officeAddress: data.officeAddress,
        consultationPriceFrom: data.consultationPriceFrom,
        consultationPriceTo: data.consultationPriceTo,
        cvUrl: data.cvUrl,
        websiteUrl: data.websiteUrl,
        linkedinUrl: data.linkedinUrl,
        twitterUrl: data.twitterUrl,
        facebookUrl: data.facebookUrl,
        profileSlug: data.profileSlug,
      },
    });
  }

  async updateVisibilitySettings(userId, settings) {
    return prisma.lawyerProfile.update({
      where: { userId },
      data: {
        showPhone: settings.showPhone,
        showEmail: settings.showEmail,
        showAddress: settings.showAddress,
        showSocialLinks: settings.showSocialLinks,
        showAge: settings.showAge,
      },
    });
  }

  async listPublicLawyers(query) {
    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(query.pageSize, 10) || 20));
    const skip = (page - 1) * pageSize;

    const where = {
      isPubliclyVisible: true,
      verificationStatus: 'VERIFIED',
      onboardingStatus: 'APPROVED',
    };

    if (query.governorateId) where.governorateId = query.governorateId;
    if (query.areaId) where.areaId = query.areaId;
    if (query.specializationId) {
      where.specializations = { some: { specializationId: query.specializationId } };
    }
    if (query.search) {
      where.OR = [
        { displayName: { contains: query.search } },
        { firstName: { contains: query.search } },
        { lastName: { contains: query.search } },
        { professionalTitle: { contains: query.search } },
      ];
    }

    const [lawyers, totalItems] = await Promise.all([
      prisma.lawyerProfile.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          specializations: { include: { specialization: { select: { id: true, nameEn: true, nameAr: true } } } },
          governorate: { select: { id: true, nameEn: true, nameAr: true } },
          area: { select: { id: true, nameEn: true, nameAr: true } },
          ratingSummary: true,
        },
      }),
      prisma.lawyerProfile.count({ where }),
    ]);

    const totalPages = Math.ceil(totalItems / pageSize);
    return {
      lawyers,
      meta: { page, pageSize, totalItems, totalPages, hasNextPage: page < totalPages, hasPreviousPage: page > 1 },
    };
  }

  _publicIncludes() {
    return {
      user: { select: { email: true, phone: true } },
      specializations: { include: { specialization: true } },
      education: { orderBy: { endYear: 'desc' } },
      experiences: { orderBy: { endYear: 'desc' } },
      certificates: { orderBy: { issueDate: 'desc' } },
      media: { orderBy: { sortOrder: 'asc' } },
      governorate: { select: { id: true, nameEn: true, nameAr: true } },
      area: { select: { id: true, nameEn: true, nameAr: true } },
      ratingSummary: true,
      reviews: {
        where: { moderationStatus: 'APPROVED' },
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: { clientProfile: { select: { displayName: true, avatarUrl: true } } },
      },
    };
  }

  _applyVisibility(profile) {
    const result = { ...profile };
    if (!profile.showPhone) { result.user = { ...result.user, phone: undefined }; result.alternativePhone = undefined; }
    if (!profile.showEmail) { result.user = { ...result.user, email: undefined }; }
    if (!profile.showAddress) { result.officeAddress = undefined; result.officeTitle = undefined; }
    if (!profile.showSocialLinks) { result.linkedinUrl = undefined; result.twitterUrl = undefined; result.facebookUrl = undefined; result.websiteUrl = undefined; }
    if (!profile.showAge) { result.dateOfBirth = undefined; }
    return result;
  }
}

module.exports = new LawyerProfilesService();

