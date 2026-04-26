const router = require('express').Router();
const c = require('./subscriptions.controller');
const { authenticate, authorize } = require('../../middlewares/auth');
const { ROLES } = require('../../common/constants');

/**
 * @swagger
 * /subscriptions/current:
 *   get:
 *     summary: Get current subscription (lawyer)
 *     tags: [Subscriptions]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Current subscription details
 */
router.get('/current', authenticate, authorize(ROLES.LAWYER), c.getCurrent);

/**
 * @swagger
 * /subscriptions/subscribe:
 *   post:
 *     summary: Subscribe to a plan (lawyer)
 *     tags: [Subscriptions]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [planId]
 *             properties:
 *               planId: { type: string }
 *     responses:
 *       201:
 *         description: Subscription created
 */
router.post('/subscribe', authenticate, authorize(ROLES.LAWYER), c.subscribe);

/**
 * @swagger
 * /subscriptions/cancel:
 *   post:
 *     summary: Cancel current subscription (lawyer)
 *     tags: [Subscriptions]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Subscription cancelled
 */
router.post('/cancel', authenticate, authorize(ROLES.LAWYER), c.cancel);

/**
 * @swagger
 * /subscriptions/history:
 *   get:
 *     summary: Get subscription history (lawyer)
 *     tags: [Subscriptions]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/PageSizeParam'
 *     responses:
 *       200:
 *         description: Subscription history
 */
router.get('/history', authenticate, authorize(ROLES.LAWYER), c.history);

/**
 * @swagger
 * /subscriptions/admin/all:
 *   get:
 *     summary: List all subscriptions (admin)
 *     tags: [Subscriptions, Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/PageSizeParam'
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [ACTIVE, EXPIRED, CANCELLED, PENDING, GRACE_PERIOD] }
 *     responses:
 *       200:
 *         description: Paginated list of all subscriptions
 */
router.get('/admin/all', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.listAll);

module.exports = router;
