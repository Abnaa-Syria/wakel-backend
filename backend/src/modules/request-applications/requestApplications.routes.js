const router = require('express').Router();
const c = require('./requestApplications.controller');
const { authenticate, authorize } = require('../../middlewares/auth');
const { ROLES } = require('../../common/constants');

/**
 * @swagger
 * /request-applications:
 *   post:
 *     summary: Submit a proposal/application (lawyer)
 *     tags: [Request Applications]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [legalRequestId]
 *             properties:
 *               legalRequestId: { type: string }
 *               proposedPrice: { type: number }
 *               proposalMessage: { type: string }
 *               estimatedAvailability: { type: string }
 *               notes: { type: string }
 *     responses:
 *       201:
 *         description: Application submitted
 */
router.post('/', authenticate, authorize(ROLES.LAWYER), c.submit);

/**
 * @swagger
 * /request-applications/{id}/withdraw:
 *   post:
 *     summary: Withdraw own application (lawyer)
 *     tags: [Request Applications]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Application withdrawn
 */
router.post('/:id/withdraw', authenticate, authorize(ROLES.LAWYER), c.withdraw);

/**
 * @swagger
 * /request-applications/my:
 *   get:
 *     summary: List own applications (lawyer)
 *     tags: [Request Applications]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/PageSizeParam'
 *     responses:
 *       200:
 *         description: Paginated list of own applications
 */
router.get('/my', authenticate, authorize(ROLES.LAWYER), c.listMine);

/**
 * @swagger
 * /request-applications/{id}/hide:
 *   post:
 *     summary: Hide a request from feed (lawyer)
 *     tags: [Request Applications]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Request hidden
 */
router.post('/:id/hide', authenticate, authorize(ROLES.LAWYER), c.hide);

/**
 * @swagger
 * /request-applications/{id}/accept:
 *   post:
 *     summary: Accept an application (client)
 *     tags: [Request Applications]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Application accepted
 */
router.post('/:id/accept', authenticate, authorize(ROLES.CLIENT), c.accept);

/**
 * @swagger
 * /request-applications/{id}/reject:
 *   post:
 *     summary: Reject an application (client)
 *     tags: [Request Applications]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Application rejected
 */
router.post('/:id/reject', authenticate, authorize(ROLES.CLIENT), c.reject);

/**
 * @swagger
 * /request-applications/admin/all:
 *   get:
 *     summary: List all applications (admin)
 *     tags: [Request Applications, Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/PageSizeParam'
 *       - $ref: '#/components/parameters/SearchParam'
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [SUBMITTED, SHORTLISTED, ACCEPTED, REJECTED, WITHDRAWN] }
 *     responses:
 *       200:
 *         description: Paginated list of all applications
 */
router.get('/admin/all', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.listAll);

module.exports = router;
