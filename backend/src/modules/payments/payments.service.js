const prisma = require('../../config/database');
const { NotFoundError, BadRequestError } = require('../../common/errors/AppError');
const { parsePagination, buildPaginationMeta } = require('../../common/helpers/pagination');
const { PAYMENT_STATUSES } = require('../../common/constants');

class PaymentsService {
  /**
   * Create a payment record for a subscription.
   */
  async createPayment({ subscriptionId, amount, currency, paymentMethod, transactionId, metadata }) {
    const subscription = await prisma.subscription.findUnique({ where: { id: subscriptionId } });
    if (!subscription) throw new NotFoundError('Subscription not found');

    return prisma.payment.create({
      data: {
        subscriptionId,
        amount,
        currency: currency || 'SAR',
        status: PAYMENT_STATUSES.PENDING,
        paymentMethod: paymentMethod || null,
        transactionId: transactionId || null,
        metadata: metadata || undefined,
      },
    });
  }

  /**
   * Mark a payment as completed (simulate gateway callback).
   */
  async completePayment(paymentId) {
    const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
    if (!payment) throw new NotFoundError('Payment not found');
    if (payment.status === PAYMENT_STATUSES.COMPLETED) throw new BadRequestError('Payment already completed');

    return prisma.payment.update({
      where: { id: paymentId },
      data: { status: PAYMENT_STATUSES.COMPLETED, paidAt: new Date() },
    });
  }

  /**
   * Mark a payment as failed.
   */
  async failPayment(paymentId) {
    const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
    if (!payment) throw new NotFoundError('Payment not found');

    return prisma.payment.update({
      where: { id: paymentId },
      data: { status: PAYMENT_STATUSES.FAILED },
    });
  }

  /**
   * Process a refund (mock).
   */
  async refundPayment(paymentId) {
    const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
    if (!payment) throw new NotFoundError('Payment not found');
    if (payment.status !== PAYMENT_STATUSES.COMPLETED) throw new BadRequestError('Only completed payments can be refunded');

    return prisma.payment.update({
      where: { id: paymentId },
      data: { status: PAYMENT_STATUSES.REFUNDED },
    });
  }

  /**
   * Get a single payment by ID.
   */
  async getPaymentById(id) {
    const payment = await prisma.payment.findUnique({
      where: { id },
      include: {
        subscription: {
          include: {
            plan: { select: { id: true, nameEn: true, nameAr: true, cycle: true } },
            lawyerProfile: { select: { id: true, displayName: true, user: { select: { email: true } } } },
          },
        },
      },
    });
    if (!payment) throw new NotFoundError('Payment not found');
    return payment;
  }

  /**
   * List all payments (admin).
   */
  async listPayments(query) {
    const { skip, take, page, pageSize } = parsePagination(query);
    const where = {};

    if (query.status) where.status = query.status;
    if (query.subscriptionId) where.subscriptionId = query.subscriptionId;
    if (query.paymentMethod) where.paymentMethod = query.paymentMethod;

    if (query.dateFrom || query.dateTo) {
      where.createdAt = {};
      if (query.dateFrom) where.createdAt.gte = new Date(query.dateFrom);
      if (query.dateTo) where.createdAt.lte = new Date(query.dateTo);
    }

    const [payments, totalItems] = await Promise.all([
      prisma.payment.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          subscription: {
            include: {
              plan: { select: { id: true, nameEn: true, nameAr: true, cycle: true } },
              lawyerProfile: { select: { id: true, displayName: true, user: { select: { email: true } } } },
            },
          },
        },
      }),
      prisma.payment.count({ where }),
    ]);

    return { payments, meta: buildPaginationMeta(totalItems, page, pageSize) };
  }

  /**
   * Get revenue summary (admin dashboard).
   */
  async getRevenueSummary() {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    const [totalRevenue, monthlyRevenue, yearlyRevenue, totalPayments, completedPayments, pendingPayments, failedPayments] = await Promise.all([
      prisma.payment.aggregate({ where: { status: 'COMPLETED' }, _sum: { amount: true } }),
      prisma.payment.aggregate({ where: { status: 'COMPLETED', paidAt: { gte: startOfMonth } }, _sum: { amount: true } }),
      prisma.payment.aggregate({ where: { status: 'COMPLETED', paidAt: { gte: startOfYear } }, _sum: { amount: true } }),
      prisma.payment.count(),
      prisma.payment.count({ where: { status: 'COMPLETED' } }),
      prisma.payment.count({ where: { status: 'PENDING' } }),
      prisma.payment.count({ where: { status: 'FAILED' } }),
    ]);

    return {
      totalRevenue: totalRevenue._sum.amount || 0,
      monthlyRevenue: monthlyRevenue._sum.amount || 0,
      yearlyRevenue: yearlyRevenue._sum.amount || 0,
      counts: { totalPayments, completedPayments, pendingPayments, failedPayments },
    };
  }
}

module.exports = new PaymentsService();

