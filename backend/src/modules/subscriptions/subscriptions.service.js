const prisma = require('../../config/database');
const { NotFoundError, BadRequestError } = require('../../common/errors/AppError');
const { parsePagination, buildPaginationMeta } = require('../../common/helpers/pagination');
const { SUBSCRIPTION_STATUSES, PLAN_CYCLES } = require('../../common/constants');

class SubscriptionsService {
  async getCurrentSubscription(userId) {
    const lawyer = await prisma.lawyerProfile.findUnique({ where: { userId } });
    if (!lawyer) throw new NotFoundError('Lawyer profile not found');

    const sub = await prisma.subscription.findFirst({
      where: { lawyerProfileId: lawyer.id, status: { in: ['ACTIVE', 'GRACE_PERIOD'] } },
      include: { plan: { include: { features: true } } },
      orderBy: { createdAt: 'desc' },
    });

    return sub;
  }

  async subscribe(userId, planId) {
    const lawyer = await prisma.lawyerProfile.findUnique({ where: { userId } });
    if (!lawyer) throw new NotFoundError('Lawyer profile not found');

    const plan = await prisma.plan.findUnique({ where: { id: planId } });
    if (!plan || !plan.isActive) throw new NotFoundError('Plan not found or inactive');

    // Check existing active subscription
    const existing = await prisma.subscription.findFirst({
      where: { lawyerProfileId: lawyer.id, status: 'ACTIVE' },
    });
    if (existing) throw new BadRequestError('You already have an active subscription. Cancel it first.');

    const startDate = new Date();
    const endDate = new Date();
    if (plan.cycle === PLAN_CYCLES.MONTHLY) {
      endDate.setMonth(endDate.getMonth() + 1);
    } else {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }

    const subscription = await prisma.subscription.create({
      data: {
        lawyerProfileId: lawyer.id,
        planId,
        status: SUBSCRIPTION_STATUSES.ACTIVE,
        startDate,
        endDate,
        history: {
          create: { action: 'SUBSCRIBED', details: { planId, planName: plan.nameEn } },
        },
        payments: {
          create: {
            amount: plan.price,
            currency: plan.currency,
            status: 'COMPLETED',
            paymentMethod: 'MOCK',
            paidAt: new Date(),
          },
        },
      },
      include: { plan: { include: { features: true } } },
    });

    return subscription;
  }

  async cancelSubscription(userId) {
    const lawyer = await prisma.lawyerProfile.findUnique({ where: { userId } });
    if (!lawyer) throw new NotFoundError('Lawyer profile not found');

    const sub = await prisma.subscription.findFirst({
      where: { lawyerProfileId: lawyer.id, status: 'ACTIVE' },
    });
    if (!sub) throw new BadRequestError('No active subscription to cancel');

    return prisma.subscription.update({
      where: { id: sub.id },
      data: {
        status: SUBSCRIPTION_STATUSES.CANCELLED,
        cancelledAt: new Date(),
        history: { create: { action: 'CANCELLED', details: {} } },
      },
    });
  }

  async getSubscriptionHistory(userId) {
    const lawyer = await prisma.lawyerProfile.findUnique({ where: { userId } });
    if (!lawyer) throw new NotFoundError('Lawyer profile not found');

    return prisma.subscription.findMany({
      where: { lawyerProfileId: lawyer.id },
      orderBy: { createdAt: 'desc' },
      include: { plan: { select: { nameEn: true, nameAr: true, cycle: true, price: true } }, history: { orderBy: { createdAt: 'desc' } } },
    });
  }

  async listAll(query) {
    const { skip, take, page, pageSize } = parsePagination(query);
    const where = {};
    if (query.status) where.status = query.status;
    if (query.planId) where.planId = query.planId;

    const [subs, totalItems] = await Promise.all([
      prisma.subscription.findMany({
        where, skip, take, orderBy: { createdAt: 'desc' },
        include: {
          plan: { select: { id: true, nameEn: true, nameAr: true, cycle: true, price: true } },
          lawyerProfile: { select: { id: true, displayName: true, profileImageUrl: true, user: { select: { email: true } } } },
        },
      }),
      prisma.subscription.count({ where }),
    ]);

    return { subscriptions: subs, meta: buildPaginationMeta(totalItems, page, pageSize) };
  }
}

module.exports = new SubscriptionsService();

