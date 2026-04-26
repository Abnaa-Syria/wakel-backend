const router = require('express').Router();
const c = require('./requests.controller');
const { authenticate, authorize } = require('../../middlewares/auth');
const { ROLES } = require('../../common/constants');

// ===================== CLIENT ENDPOINTS =====================

/**
 * @swagger
 * /requests:
 *   post:
 *     summary: Create a draft legal request
 *     tags: [Requests]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, requestType]
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               requestType: { type: string, enum: [CONSULTATION, ATTENDANCE] }
 *     responses:
 *       201:
 *         description: Draft request created
 */
router.post('/', authenticate, authorize(ROLES.CLIENT), c.createDraft);

/**
 * @swagger
 * /requests/{id}/step/{step}:
 *   put:
 *     summary: Update request by step (multi-step form)
 *     tags: [Requests]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: step
 *         required: true
 *         schema: { type: integer, minimum: 1, maximum: 3 }
 *         description: "Step number: 1=basic info, 2=location/specialization, 3=budget/attachments"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               specializationId: { type: string }
 *               governorateId: { type: string }
 *               areaId: { type: string }
 *               exactLocation: { type: string }
 *               preferredDate: { type: string, format: date }
 *               preferredTime: { type: string }
 *               budgetMin: { type: number }
 *               budgetMax: { type: number }
 *               consultationChannel: { type: string, enum: [ONLINE, PHONE, IN_PERSON] }
 *     responses:
 *       200:
 *         description: Request step updated
 */
router.put('/:id/step/:step', authenticate, authorize(ROLES.CLIENT), c.updateByStep);

/**
 * @swagger
 * /requests/{id}/publish:
 *   post:
 *     summary: Publish a draft request
 *     tags: [Requests]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Request published and now visible to lawyers
 */
router.post('/:id/publish', authenticate, authorize(ROLES.CLIENT), c.publish);

/**
 * @swagger
 * /requests/my:
 *   get:
 *     summary: List own requests (client)
 *     tags: [Requests]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/PageSizeParam'
 *       - in: query
 *         name: status
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Paginated list of own requests
 */
router.get('/my', authenticate, authorize(ROLES.CLIENT), c.listMine);

/**
 * @swagger
 * /requests/my/{id}:
 *   get:
 *     summary: Get own request details (client)
 *     tags: [Requests]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Request details
 */
router.get('/my/:id', authenticate, authorize(ROLES.CLIENT), c.getDetails);

/**
 * @swagger
 * /requests/{id}/cancel:
 *   post:
 *     summary: Cancel a request
 *     tags: [Requests]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Request cancelled
 */
router.post('/:id/cancel', authenticate, authorize(ROLES.CLIENT), c.cancel);

// ===================== LAWYER ENDPOINTS =====================

/**
 * @swagger
 * /requests/open:
 *   get:
 *     summary: Browse open requests (lawyer marketplace)
 *     tags: [Requests]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/PageSizeParam'
 *       - in: query
 *         name: specializationId
 *         schema: { type: string }
 *       - in: query
 *         name: governorateId
 *         schema: { type: string }
 *       - in: query
 *         name: requestType
 *         schema: { type: string, enum: [CONSULTATION, ATTENDANCE] }
 *       - in: query
 *         name: budgetMin
 *         schema: { type: number }
 *       - in: query
 *         name: budgetMax
 *         schema: { type: number }
 *     responses:
 *       200:
 *         description: Paginated list of open requests
 */
router.get('/open', authenticate, authorize(ROLES.LAWYER), c.browseOpen);

/**
 * @swagger
 * /requests/open/{id}:
 *   get:
 *     summary: Get open request details (lawyer view)
 *     tags: [Requests]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Request details for lawyer
 */
router.get('/open/:id', authenticate, authorize(ROLES.LAWYER), c.getOpenDetails);

// ===================== ADMIN ENDPOINTS =====================

/**
 * @swagger
 * /requests/admin/all:
 *   get:
 *     summary: List all requests (admin)
 *     tags: [Requests, Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/PageSizeParam'
 *       - $ref: '#/components/parameters/SearchParam'
 *       - in: query
 *         name: status
 *         schema: { type: string }
 *       - in: query
 *         name: requestType
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Paginated list of all requests
 */
router.get('/admin/all', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.listAll);

/**
 * @swagger
 * /requests/admin/{id}/status:
 *   patch:
 *     summary: Admin update request status
 *     tags: [Requests, Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status: { type: string, enum: [OPEN, UNDER_REVIEW, ASSIGNED, IN_PROGRESS, COMPLETED, CANCELLED, REJECTED, EXPIRED] }
 *               adminNotes: { type: string }
 *     responses:
 *       200:
 *         description: Request status updated
 */
router.patch('/admin/:id/status', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.adminUpdateStatus);

module.exports = router;
