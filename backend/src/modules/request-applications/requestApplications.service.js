const prisma = require('../../config/database');
const { NotFoundError, BadRequestError, ForbiddenError, ConflictError } = require('../../common/errors/AppError');
const { parsePagination, buildPaginationMeta } = require('../../common/helpers/pagination');
const { APPLICATION_STATUSES, REQUEST_STATUSES } = require('../../common/constants');

class RequestApplicationsService {
  /**
   * Lawyer: Submit a proposal to a request.
   */
  async submitApplication(userId, data) {
    const lawyer = await prisma.lawyerProfile.findUnique({ where: { userId } });
    if (!lawyer) throw new NotFoundError('Lawyer profile not found');

    const request = await prisma.legalRequest.findUnique({ where: { id: data.requestId } });
    if (!request) throw new NotFoundError('Request not found');
    if (request.status !== REQUEST_STATUSES.OPEN) {
      throw new BadRequestError('This request is not open for applications');
    }

    // Check duplicate
    const existing = await prisma.requestApplication.findUnique({
      where: { legalRequestId_lawyerProfileId: { legalRequestId: data.requestId, lawyerProfileId: lawyer.id } },
    });
    if (existing) throw new ConflictError('You have already applied to this request');

    return prisma.requestApplication.create({
      data: {
        legalRequestId: data.requestId,
        lawyerProfileId: lawyer.id,
        proposedPrice: data.proposedPrice,
        proposalMessage: data.proposalMessage,
        estimatedAvailability: data.estimatedAvailability,
        notes: data.notes,
        status: APPLICATION_STATUSES.SUBMITTED,
      },
      include: {
        legalRequest: { select: { id: true, title: true, requestType: true } },
        lawyerProfile: { select: { id: true, displayName: true } },
      },
    });
  }

  /**
   * Lawyer: Withdraw an application.
   */
  async withdrawApplication(userId, applicationId) {
    const lawyer = await prisma.lawyerProfile.findUnique({ where: { userId } });
    if (!lawyer) throw new NotFoundError('Lawyer profile not found');

    const app = await prisma.requestApplication.findUnique({ where: { id: applicationId } });
    if (!app || app.lawyerProfileId !== lawyer.id) throw new NotFoundError('Application not found');
    if (app.status !== APPLICATION_STATUSES.SUBMITTED) {
      throw new BadRequestError('Only submitted applications can be withdrawn');
    }

    return prisma.requestApplication.update({
      where: { id: applicationId },
      data: { status: APPLICATION_STATUSES.WITHDRAWN },
    });
  }

  /**
   * Lawyer: List own applications.
   */
  async listMyApplications(userId, query) {
    const lawyer = await prisma.lawyerProfile.findUnique({ where: { userId } });
    if (!lawyer) throw new NotFoundError('Lawyer profile not found');

    const { skip, take, page, pageSize } = parsePagination(query);
    const where = { lawyerProfileId: lawyer.id };
    if (query.status) where.status = query.status;

    const [apps, totalItems] = await Promise.all([
      prisma.requestApplication.findMany({
        where, skip, take, orderBy: { createdAt: 'desc' },
        include: {
          legalRequest: {
            select: { id: true, title: true, requestType: true, status: true, budgetMin: true, budgetMax: true, governorate: { select: { nameEn: true, nameAr: true } } },
          },
        },
      }),
      prisma.requestApplication.count({ where }),
    ]);

    return { applications: apps, meta: buildPaginationMeta(totalItems, page, pageSize) };
  }

  /**
   * Client: Accept an application.
   */
  async acceptApplication(userId, applicationId) {
    const client = await prisma.clientProfile.findUnique({ where: { userId } });
    if (!client) throw new NotFoundError('Client profile not found');

    const app = await prisma.requestApplication.findUnique({
      where: { id: applicationId },
      include: { legalRequest: true },
    });
    if (!app) throw new NotFoundError('Application not found');
    if (app.legalRequest.clientProfileId !== client.id) throw new ForbiddenError('Not your request');

    // Accept this application
    await prisma.requestApplication.update({
      where: { id: applicationId },
      data: { status: APPLICATION_STATUSES.ACCEPTED, respondedAt: new Date() },
    });

    // Reject other submitted applications
    await prisma.requestApplication.updateMany({
      where: { legalRequestId: app.legalRequestId, id: { not: applicationId }, status: APPLICATION_STATUSES.SUBMITTED },
      data: { status: APPLICATION_STATUSES.REJECTED, respondedAt: new Date() },
    });

    // Update request status
    await prisma.legalRequest.update({
      where: { id: app.legalRequestId },
      data: { status: REQUEST_STATUSES.ASSIGNED, assignedAt: new Date() },
    });

    return prisma.requestApplication.findUnique({
      where: { id: applicationId },
      include: { lawyerProfile: { select: { id: true, displayName: true } }, legalRequest: { select: { id: true, title: true } } },
    });
  }

  /**
   * Client: Reject an application.
   */
  async rejectApplication(userId, applicationId) {
    const client = await prisma.clientProfile.findUnique({ where: { userId } });
    if (!client) throw new NotFoundError('Client profile not found');

    const app = await prisma.requestApplication.findUnique({
      where: { id: applicationId },
      include: { legalRequest: true },
    });
    if (!app) throw new NotFoundError('Application not found');
    if (app.legalRequest.clientProfileId !== client.id) throw new ForbiddenError('Not your request');

    return prisma.requestApplication.update({
      where: { id: applicationId },
      data: { status: APPLICATION_STATUSES.REJECTED, respondedAt: new Date() },
    });
  }

  /**
   * Admin: List all applications.
   */
  async listAll(query) {
    const { skip, take, page, pageSize } = parsePagination(query);
    const where = {};
    if (query.status) where.status = query.status;
    if (query.legalRequestId) where.legalRequestId = query.legalRequestId;
    if (query.lawyerProfileId) where.lawyerProfileId = query.lawyerProfileId;

    const [apps, totalItems] = await Promise.all([
      prisma.requestApplication.findMany({
        where, skip, take, orderBy: { createdAt: 'desc' },
        include: {
          legalRequest: { select: { id: true, title: true, requestType: true, status: true } },
          lawyerProfile: { select: { id: true, displayName: true, profileImageUrl: true } },
        },
      }),
      prisma.requestApplication.count({ where }),
    ]);

    return { applications: apps, meta: buildPaginationMeta(totalItems, page, pageSize) };
  }

  /**
   * Lawyer: Hide request from own feed.
   */
  async hideRequest(userId, applicationId) {
    const lawyer = await prisma.lawyerProfile.findUnique({ where: { userId } });
    const app = await prisma.requestApplication.findUnique({ where: { id: applicationId } });
    if (!app || app.lawyerProfileId !== lawyer.id) throw new NotFoundError('Application not found');
    return prisma.requestApplication.update({ where: { id: applicationId }, data: { isHidden: true } });
  }
}

module.exports = new RequestApplicationsService();

