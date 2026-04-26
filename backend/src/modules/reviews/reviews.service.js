const prisma = require('../../config/database');
const { NotFoundError, BadRequestError, ForbiddenError } = require('../../common/errors/AppError');
const { parsePagination, buildPaginationMeta } = require('../../common/helpers/pagination');
const { REVIEW_MODERATION_STATUSES } = require('../../common/constants');

class ReviewsService {
  async createReview(userId, data) {
    const client = await prisma.clientProfile.findUnique({ where: { userId } });
    if (!client) throw new NotFoundError('Client profile not found');

    // Validate lawyer exists
    const lawyer = await prisma.lawyerProfile.findUnique({ where: { id: data.lawyerProfileId } });
    if (!lawyer) throw new NotFoundError('Lawyer not found');

    // Validate score
    if (data.score < 1 || data.score > 5) throw new BadRequestError('Score must be between 1 and 5');

    // Check duplicate review for same request
    if (data.legalRequestId) {
      const existing = await prisma.review.findUnique({
        where: { clientProfileId_legalRequestId: { clientProfileId: client.id, legalRequestId: data.legalRequestId } },
      });
      if (existing) throw new BadRequestError('You have already reviewed this engagement');
    }

    const review = await prisma.review.create({
      data: {
        lawyerProfileId: data.lawyerProfileId,
        clientProfileId: client.id,
        legalRequestId: data.legalRequestId || null,
        score: data.score,
        title: data.title,
        comment: data.comment,
        moderationStatus: REVIEW_MODERATION_STATUSES.PENDING,
      },
      include: {
        clientProfile: { select: { displayName: true, avatarUrl: true } },
      },
    });

    // Update rating summary
    await this._updateRatingSummary(data.lawyerProfileId);

    return review;
  }

  async getLawyerReviews(lawyerProfileId, query) {
    const { skip, take, page, pageSize } = parsePagination(query);
    const where = {
      lawyerProfileId,
      moderationStatus: REVIEW_MODERATION_STATUSES.APPROVED,
    };

    const [reviews, totalItems] = await Promise.all([
      prisma.review.findMany({
        where, skip, take, orderBy: { createdAt: 'desc' },
        include: { clientProfile: { select: { displayName: true, avatarUrl: true } } },
      }),
      prisma.review.count({ where }),
    ]);

    return { reviews, meta: buildPaginationMeta(totalItems, page, pageSize) };
  }

  async getMyReviews(userId, query) {
    const client = await prisma.clientProfile.findUnique({ where: { userId } });
    if (!client) throw new NotFoundError('Client not found');

    const { skip, take, page, pageSize } = parsePagination(query);
    const [reviews, totalItems] = await Promise.all([
      prisma.review.findMany({
        where: { clientProfileId: client.id }, skip, take, orderBy: { createdAt: 'desc' },
        include: { lawyerProfile: { select: { id: true, displayName: true, profileImageUrl: true } } },
      }),
      prisma.review.count({ where: { clientProfileId: client.id } }),
    ]);

    return { reviews, meta: buildPaginationMeta(totalItems, page, pageSize) };
  }

  // Admin moderation
  async listAllReviews(query) {
    const { skip, take, page, pageSize } = parsePagination(query);
    const where = {};
    if (query.moderationStatus) where.moderationStatus = query.moderationStatus;
    if (query.lawyerProfileId) where.lawyerProfileId = query.lawyerProfileId;

    const [reviews, totalItems] = await Promise.all([
      prisma.review.findMany({
        where, skip, take, orderBy: { createdAt: 'desc' },
        include: {
          clientProfile: { select: { id: true, displayName: true } },
          lawyerProfile: { select: { id: true, displayName: true } },
          legalRequest: { select: { id: true, title: true } },
        },
      }),
      prisma.review.count({ where }),
    ]);

    return { reviews, meta: buildPaginationMeta(totalItems, page, pageSize) };
  }

  async moderateReview(reviewId, status, moderationNote = null) {
    const review = await prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) throw new NotFoundError('Review not found');

    const updated = await prisma.review.update({
      where: { id: reviewId },
      data: { moderationStatus: status, moderationNote },
    });

    // Recalculate rating summary
    await this._updateRatingSummary(review.lawyerProfileId);

    return updated;
  }

  async deleteReview(reviewId) {
    const review = await prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) throw new NotFoundError('Review not found');

    await prisma.review.delete({ where: { id: reviewId } });
    await this._updateRatingSummary(review.lawyerProfileId);

    return { message: 'Review deleted' };
  }

  async _updateRatingSummary(lawyerProfileId) {
    const reviews = await prisma.review.findMany({
      where: { lawyerProfileId, moderationStatus: 'APPROVED' },
      select: { score: true },
    });

    const totalReviews = reviews.length;
    const averageScore = totalReviews > 0 ? reviews.reduce((sum, r) => sum + r.score, 0) / totalReviews : 0;

    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    reviews.forEach((r) => { counts[r.score]++; });

    await prisma.ratingSummary.upsert({
      where: { lawyerProfileId },
      create: {
        lawyerProfileId,
        averageScore: averageScore.toFixed(2),
        totalReviews,
        oneStarCount: counts[1], twoStarCount: counts[2], threeStarCount: counts[3], fourStarCount: counts[4], fiveStarCount: counts[5],
      },
      update: {
        averageScore: averageScore.toFixed(2),
        totalReviews,
        oneStarCount: counts[1], twoStarCount: counts[2], threeStarCount: counts[3], fourStarCount: counts[4], fiveStarCount: counts[5],
      },
    });
  }
}

module.exports = new ReviewsService();

