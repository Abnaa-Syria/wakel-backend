const router = require('express').Router();
const c = require('./reviews.controller');
const { authenticate, authorize } = require('../../middlewares/auth');
const { ROLES } = require('../../common/constants');

/**
 * @swagger
 * /reviews:
 *   post:
 *     summary: Create a review for a lawyer (client)
 *     tags: [Reviews]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [lawyerProfileId, score]
 *             properties:
 *               lawyerProfileId: { type: string }
 *               legalRequestId: { type: string }
 *               score: { type: integer, minimum: 1, maximum: 5 }
 *               title: { type: string }
 *               comment: { type: string }
 *     responses:
 *       201:
 *         description: Review created
 */
router.post('/', authenticate, authorize(ROLES.CLIENT), c.create);

/**
 * @swagger
 * /reviews/my:
 *   get:
 *     summary: List own submitted reviews (client)
 *     tags: [Reviews]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/PageSizeParam'
 *     responses:
 *       200:
 *         description: Paginated list of own reviews
 */
router.get('/my', authenticate, authorize(ROLES.CLIENT), c.getMyReviews);

/**
 * @swagger
 * /reviews/lawyer/{lawyerProfileId}:
 *   get:
 *     summary: Get reviews for a specific lawyer (public)
 *     tags: [Reviews]
 *     parameters:
 *       - in: path
 *         name: lawyerProfileId
 *         required: true
 *         schema: { type: string }
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/PageSizeParam'
 *     responses:
 *       200:
 *         description: Paginated list of lawyer reviews
 */
router.get('/lawyer/:lawyerProfileId', c.getLawyerReviews);

/**
 * @swagger
 * /reviews/admin/all:
 *   get:
 *     summary: List all reviews (admin)
 *     tags: [Reviews, Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/PageSizeParam'
 *       - $ref: '#/components/parameters/SearchParam'
 *       - in: query
 *         name: moderationStatus
 *         schema: { type: string, enum: [PENDING, APPROVED, REJECTED, HIDDEN] }
 *     responses:
 *       200:
 *         description: Paginated list of all reviews
 */
router.get('/admin/all', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.listAll);

/**
 * @swagger
 * /reviews/admin/{id}/moderate:
 *   patch:
 *     summary: Moderate a review (approve/reject/hide)
 *     tags: [Reviews, Admin]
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
 *             required: [moderationStatus]
 *             properties:
 *               moderationStatus: { type: string, enum: [APPROVED, REJECTED, HIDDEN] }
 *               moderationNote: { type: string }
 *     responses:
 *       200:
 *         description: Review moderated
 */
router.patch('/admin/:id/moderate', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.moderate);

/**
 * @swagger
 * /reviews/admin/{id}:
 *   delete:
 *     summary: Delete a review (admin)
 *     tags: [Reviews, Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Review deleted
 */
router.delete('/admin/:id', authenticate, authorize(ROLES.SUPER_ADMIN), c.delete);

module.exports = router;
