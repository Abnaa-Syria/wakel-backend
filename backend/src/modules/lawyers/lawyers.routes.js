const router = require('express').Router();
const lawyersController = require('./lawyers.controller');
const { authenticate, authorize } = require('../../middlewares/auth');
const { ROLES } = require('../../common/constants');

/**
 * @swagger
 * /lawyers:
 *   get:
 *     summary: List all lawyers (Admin)
 *     tags: [Lawyers]
 *     security: [{ BearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/PageSizeParam'
 *       - $ref: '#/components/parameters/SearchParam'
 *       - in: query
 *         name: onboardingStatus
 *         schema: { type: string, enum: [DRAFT, INCOMPLETE, SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED] }
 *       - in: query
 *         name: verificationStatus
 *         schema: { type: string, enum: [UNVERIFIED, PENDING, VERIFIED, REJECTED] }
 *       - in: query
 *         name: governorateId
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Paginated list of lawyers
 */
router.get('/', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), lawyersController.list);

/**
 * @swagger
 * /lawyers/me:
 *   get:
 *     summary: Get my lawyer profile
 *     tags: [Lawyers]
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Lawyer profile
 */
router.get('/me', authenticate, authorize(ROLES.LAWYER), lawyersController.getMyProfile);

/**
 * @swagger
 * /lawyers/{id}:
 *   get:
 *     summary: Get lawyer by ID (Admin)
 *     tags: [Lawyers]
 *     security: [{ BearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Lawyer details
 */
router.get('/:id', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), lawyersController.getById);

/**
 * @swagger
 * /lawyers/{id}/status:
 *   patch:
 *     summary: Update lawyer status (Admin)
 *     tags: [Lawyers]
 *     security: [{ BearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               onboardingStatus: { type: string }
 *               verificationStatus: { type: string }
 *               isPubliclyVisible: { type: boolean }
 *               rejectionNotes: { type: string }
 *     responses:
 *       200:
 *         description: Status updated
 */
router.patch('/:id/status', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), lawyersController.updateStatus);

module.exports = router;

