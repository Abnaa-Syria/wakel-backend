const prisma = require('../../config/database');

class DashboardStatsService {
  async getOverview() {
    const [
      totalClients, totalLawyers, approvedLawyers, pendingLawyers, rejectedLawyers, suspendedUsers,
      totalRequests, openRequests, assignedRequests, completedRequests,
      totalReviews, activeSubscriptions, recentActivity,
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'CLIENT', deletedAt: null } }),
      prisma.user.count({ where: { role: 'LAWYER', deletedAt: null } }),
      prisma.lawyerProfile.count({ where: { onboardingStatus: 'APPROVED' } }),
      prisma.lawyerProfile.count({ where: { onboardingStatus: { in: ['SUBMITTED', 'UNDER_REVIEW'] } } }),
      prisma.lawyerProfile.count({ where: { onboardingStatus: 'REJECTED' } }),
      prisma.user.count({ where: { status: 'SUSPENDED' } }),
      prisma.legalRequest.count(),
      prisma.legalRequest.count({ where: { status: 'OPEN' } }),
      prisma.legalRequest.count({ where: { status: 'ASSIGNED' } }),
      prisma.legalRequest.count({ where: { status: 'COMPLETED' } }),
      prisma.review.count(),
      prisma.subscription.count({ where: { status: 'ACTIVE' } }),
      prisma.adminActionLog.findMany({ take: 20, orderBy: { createdAt: 'desc' }, include: { admin: { select: { email: true, role: true } } } }),
    ]);

    return {
      users: { totalClients, totalLawyers, approvedLawyers, pendingLawyers, rejectedLawyers, suspendedUsers },
      requests: { totalRequests, openRequests, assignedRequests, completedRequests },
      reviews: { totalReviews },
      subscriptions: { activeSubscriptions },
      recentActivity,
    };
  }

  async getMonthlyStats() {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [newClients, newLawyers, newRequests, newReviews] = await Promise.all([
      prisma.user.count({ where: { role: 'CLIENT', createdAt: { gte: startOfMonth } } }),
      prisma.user.count({ where: { role: 'LAWYER', createdAt: { gte: startOfMonth } } }),
      prisma.legalRequest.count({ where: { createdAt: { gte: startOfMonth } } }),
      prisma.review.count({ where: { createdAt: { gte: startOfMonth } } }),
    ]);

    return { period: 'current_month', newClients, newLawyers, newRequests, newReviews };
  }
}

module.exports = new DashboardStatsService();

