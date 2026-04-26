const prisma = require('../../config/database');
const { NotFoundError, BadRequestError, ForbiddenError } = require('../../common/errors/AppError');
const { parsePagination, buildPaginationMeta } = require('../../common/helpers/pagination');
const { REQUEST_STATUSES } = require('../../common/constants');

class RequestsService {
  /**
   * Create a new draft request.
   */
  async createDraft(userId, data) {
    const client = await prisma.clientProfile.findUnique({ where: { userId } });
    if (!client) throw new NotFoundError('Client profile not found');

    return prisma.legalRequest.create({
      data: {
        clientProfileId: client.id,
        requestType: data.requestType,
        title: data.title,
        description: data.description,
        status: REQUEST_STATUSES.DRAFT,
        currentStep: 1,
      },
      include: { clientProfile: { select: { displayName: true } } },
    });
  }

  /**
   * Update request by step (multi-step form).
   */
  async updateByStep(userId, requestId, step, data) {
    const request = await this._getOwnRequest(userId, requestId);

    if (request.status !== REQUEST_STATUSES.DRAFT) {
      throw new BadRequestError('Only draft requests can be updated');
    }

    let updateData = { currentStep: Math.max(request.currentStep, step) };

    switch (step) {
      case 1:
        updateData.title = data.title;
        updateData.description = data.description;
        break;
      case 2:
        updateData.specializationId = data.specializationId;
        updateData.governorateId = data.governorateId;
        updateData.areaId = data.areaId;
        updateData.exactLocation = data.exactLocation;
        updateData.courtName = data.courtName;
        updateData.authorityName = data.authorityName;
        updateData.consultationChannel = data.consultationChannel;
        updateData.preferredDate = data.preferredDate ? new Date(data.preferredDate) : undefined;
        updateData.preferredTime = data.preferredTime;
        break;
      case 3:
        updateData.budgetMin = data.budgetMin;
        updateData.budgetMax = data.budgetMax;
        break;
      default:
        throw new BadRequestError('Invalid step number');
    }

    return prisma.legalRequest.update({
      where: { id: requestId },
      data: updateData,
      include: this._defaultIncludes(),
    });
  }

  /**
   * Publish a draft request (make it open for applications).
   */
  async publishRequest(userId, requestId) {
    const request = await this._getOwnRequest(userId, requestId);

    if (request.status !== REQUEST_STATUSES.DRAFT) {
      throw new BadRequestError('Only draft requests can be published');
    }

    if (!request.title || !request.requestType) {
      throw new BadRequestError('Request must have a title and type before publishing');
    }

    return prisma.legalRequest.update({
      where: { id: requestId },
      data: {
        status: REQUEST_STATUSES.OPEN,
        publishedAt: new Date(),
      },
      include: this._defaultIncludes(),
    });
  }

  /**
   * List requests for the current client.
   */
  async listMyRequests(userId, query) {
    const client = await prisma.clientProfile.findUnique({ where: { userId } });
    if (!client) throw new NotFoundError('Client profile not found');

    const { skip, take, page, pageSize } = parsePagination(query);
    const where = { clientProfileId: client.id };
    if (query.status) where.status = query.status;
    if (query.requestType) where.requestType = query.requestType;

    const [requests, totalItems] = await Promise.all([
      prisma.legalRequest.findMany({
        where, skip, take, orderBy: { createdAt: 'desc' },
        include: {
          specialization: { select: { id: true, nameEn: true, nameAr: true } },
          governorate: { select: { id: true, nameEn: true, nameAr: true } },
          _count: { select: { applications: true, attachments: true } },
        },
      }),
      prisma.legalRequest.count({ where }),
    ]);

    return { requests, meta: buildPaginationMeta(totalItems, page, pageSize) };
  }

  /**
   * Get request details (for owner).
   */
  async getRequestDetails(userId, requestId) {
    return this._getOwnRequest(userId, requestId);
  }

  /**
   * Cancel a request.
   */
  async cancelRequest(userId, requestId) {
    const request = await this._getOwnRequest(userId, requestId);
    const cancellableStatuses = [REQUEST_STATUSES.DRAFT, REQUEST_STATUSES.OPEN, REQUEST_STATUSES.PUBLISHED];
    if (!cancellableStatuses.includes(request.status)) {
      throw new BadRequestError('This request cannot be cancelled in its current status');
    }

    return prisma.legalRequest.update({
      where: { id: requestId },
      data: { status: REQUEST_STATUSES.CANCELLED, cancelledAt: new Date() },
    });
  }

  /**
   * Browse open requests (for lawyers).
   */
  async browseOpenRequests(query) {
    const { skip, take, page, pageSize } = parsePagination(query);
    const where = { status: REQUEST_STATUSES.OPEN };

    if (query.specializationId) where.specializationId = query.specializationId;
    if (query.governorateId) where.governorateId = query.governorateId;
    if (query.areaId) where.areaId = query.areaId;
    if (query.requestType) where.requestType = query.requestType;
    if (query.minBudget) where.budgetMin = { gte: parseFloat(query.minBudget) };
    if (query.maxBudget) where.budgetMax = { lte: parseFloat(query.maxBudget) };
    if (query.search) {
      where.OR = [
        { title: { contains: query.search } },
        { description: { contains: query.search } },
      ];
    }

    const [requests, totalItems] = await Promise.all([
      prisma.legalRequest.findMany({
        where, skip, take, orderBy: { publishedAt: 'desc' },
        include: {
          clientProfile: { select: { displayName: true, avatarUrl: true } },
          specialization: { select: { id: true, nameEn: true, nameAr: true } },
          governorate: { select: { id: true, nameEn: true, nameAr: true } },
          area: { select: { id: true, nameEn: true, nameAr: true } },
          _count: { select: { applications: true } },
        },
      }),
      prisma.legalRequest.count({ where }),
    ]);

    return { requests, meta: buildPaginationMeta(totalItems, page, pageSize) };
  }

  /**
   * Get request details for lawyer (public view of open request).
   */
  async getOpenRequestDetails(requestId) {
    const request = await prisma.legalRequest.findUnique({
      where: { id: requestId },
      include: {
        clientProfile: { select: { displayName: true, avatarUrl: true } },
        specialization: true,
        governorate: true,
        area: true,
        attachments: true,
        _count: { select: { applications: true } },
      },
    });

    if (!request) throw new NotFoundError('Request not found');
    return request;
  }

  /**
   * Admin: List all requests.
   */
  async listAllRequests(query) {
    const { skip, take, page, pageSize } = parsePagination(query);
    const where = {};
    if (query.status) where.status = query.status;
    if (query.requestType) where.requestType = query.requestType;
    if (query.search) { where.OR = [{ title: { contains: query.search } }, { description: { contains: query.search } }]; }

    const [requests, totalItems] = await Promise.all([
      prisma.legalRequest.findMany({
        where, skip, take, orderBy: { createdAt: 'desc' },
        include: {
          clientProfile: { select: { id: true, displayName: true } },
          specialization: { select: { id: true, nameEn: true, nameAr: true } },
          governorate: { select: { id: true, nameEn: true, nameAr: true } },
          _count: { select: { applications: true, attachments: true } },
        },
      }),
      prisma.legalRequest.count({ where }),
    ]);

    return { requests, meta: buildPaginationMeta(totalItems, page, pageSize) };
  }

  /**
   * Admin: Force update request status.
   */
  async adminUpdateStatus(requestId, status) {
    const request = await prisma.legalRequest.findUnique({ where: { id: requestId } });
    if (!request) throw new NotFoundError('Request not found');

    const data = { status };
    if (status === REQUEST_STATUSES.COMPLETED) data.completedAt = new Date();
    if (status === REQUEST_STATUSES.CANCELLED) data.cancelledAt = new Date();
    if (status === REQUEST_STATUSES.ASSIGNED) data.assignedAt = new Date();

    return prisma.legalRequest.update({ where: { id: requestId }, data });
  }

  // ============================
  // PRIVATE HELPERS
  // ============================

  async _getOwnRequest(userId, requestId) {
    const client = await prisma.clientProfile.findUnique({ where: { userId } });
    if (!client) throw new NotFoundError('Client profile not found');

    const request = await prisma.legalRequest.findUnique({
      where: { id: requestId },
      include: this._defaultIncludes(),
    });

    if (!request) throw new NotFoundError('Request not found');
    if (request.clientProfileId !== client.id) throw new ForbiddenError('You do not own this request');

    return request;
  }

  _defaultIncludes() {
    return {
      clientProfile: { select: { id: true, displayName: true, avatarUrl: true } },
      specialization: true,
      governorate: true,
      area: true,
      attachments: true,
      applications: {
        include: { lawyerProfile: { select: { id: true, displayName: true, profileImageUrl: true, verificationStatus: true } } },
      },
      _count: { select: { applications: true } },
    };
  }
}

module.exports = new RequestsService();

