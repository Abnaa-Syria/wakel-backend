const prisma = require('../../config/database');
const { parsePagination, buildPaginationMeta } = require('../../common/helpers/pagination');
const { SORT_OPTIONS } = require('../../common/constants');

class SearchService {
  /**
   * Advanced lawyer search with filters and sorting.
   */
  async searchLawyers(query) {
    const { skip, take, page, pageSize } = parsePagination(query);

    const where = {
      isPubliclyVisible: true,
      verificationStatus: 'VERIFIED',
      onboardingStatus: 'APPROVED',
    };

    // Text search
    if (query.lawyerName || query.search) {
      const term = query.lawyerName || query.search;
      where.OR = [
        { displayName: { contains: term } },
        { firstName: { contains: term } },
        { lastName: { contains: term } },
        { professionalTitle: { contains: term } },
        { bio: { contains: term } },
      ];
    }

    // Location filters
    if (query.governorateId) where.governorateId = query.governorateId;
    if (query.areaId) where.areaId = query.areaId;

    // Specialization filter
    if (query.specializationId) {
      where.specializations = { some: { specializationId: query.specializationId } };
    }

    // Price range
    if (query.minPrice) where.consultationPriceFrom = { gte: parseFloat(query.minPrice) };
    if (query.maxPrice) where.consultationPriceTo = { lte: parseFloat(query.maxPrice) };

    // Experience years
    if (query.minExperience) where.yearsOfExperience = { ...(where.yearsOfExperience || {}), gte: parseInt(query.minExperience, 10) };

    // Verified only (already filtered above, but explicit flag support)
    if (query.verifiedOnly === 'true') where.verificationStatus = 'VERIFIED';

    // Rating filter (requires join with ratingSummary)
    let havingRating = null;
    if (query.minRating) havingRating = parseFloat(query.minRating);

    // Sorting
    let orderBy = [{ createdAt: 'desc' }];
    switch (query.sortBy) {
      case SORT_OPTIONS.HIGHEST_RATED:
        // Will sort after fetch if needed, or use raw query
        orderBy = [{ ratingSummary: { averageScore: 'desc' } }];
        break;
      case SORT_OPTIONS.MOST_EXPERIENCED:
        orderBy = [{ yearsOfExperience: 'desc' }];
        break;
      case SORT_OPTIONS.NEWEST:
        orderBy = [{ createdAt: 'desc' }];
        break;
      case SORT_OPTIONS.LOWEST_PRICE:
        orderBy = [{ consultationPriceFrom: 'asc' }];
        break;
      case SORT_OPTIONS.HIGHEST_PRICE:
        orderBy = [{ consultationPriceFrom: 'desc' }];
        break;
      default:
        break;
    }

    const [lawyers, totalItems] = await Promise.all([
      prisma.lawyerProfile.findMany({
        where,
        skip,
        take,
        orderBy,
        include: {
          specializations: { include: { specialization: { select: { id: true, nameEn: true, nameAr: true, slug: true } } } },
          governorate: { select: { id: true, nameEn: true, nameAr: true } },
          area: { select: { id: true, nameEn: true, nameAr: true } },
          ratingSummary: true,
          _count: { select: { reviews: true } },
        },
      }),
      prisma.lawyerProfile.count({ where }),
    ]);

    // Post-filter by rating if needed
    let filteredLawyers = lawyers;
    if (havingRating) {
      filteredLawyers = lawyers.filter(
        (l) => l.ratingSummary && parseFloat(l.ratingSummary.averageScore) >= havingRating
      );
    }

    return {
      lawyers: filteredLawyers,
      meta: buildPaginationMeta(totalItems, page, pageSize),
    };
  }

  /**
   * Get search filter options (specializations, governorates, etc.) for the frontend.
   */
  async getFilterOptions() {
    const [specializations, governorates] = await Promise.all([
      prisma.specialization.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' }, select: { id: true, nameEn: true, nameAr: true, slug: true } }),
      prisma.governorate.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
        select: { id: true, nameEn: true, nameAr: true, areas: { where: { isActive: true }, select: { id: true, nameEn: true, nameAr: true }, orderBy: { sortOrder: 'asc' } } },
      }),
    ]);

    return { specializations, governorates };
  }
}

module.exports = new SearchService();

