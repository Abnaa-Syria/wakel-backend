const router = require('express').Router();
const { authenticate, authorize } = require('../../middlewares/auth');
const { ROLES } = require('../../common/constants');
const { logAdminAction } = require('../../middlewares/adminLogger');
const controller = require('./payments.controller');

/**
 * @swagger
 * /payments:
 *   get:
 *     summary: List all payments (admin)
 *     tags: [Payments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/PageSizeParam'
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [PENDING, COMPLETED, FAILED, REFUNDED] }
 *     responses:
 *       200:
 *         description: Paginated list of payments
 */
router.get('/', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), controller.getPayments);

/**
 * @swagger
 * /payments/revenue-summary:
 *   get:
 *     summary: Get revenue summary (admin)
 *     tags: [Payments]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Revenue summary (total, monthly, etc.)
 */
router.get('/revenue-summary', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), controller.getRevenueSummary);

/**
 * @swagger
 * /payments/{id}:
 *   get:
 *     summary: Get payment details (admin)
 *     tags: [Payments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Payment details
 */
router.get('/:id', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), controller.getPayment);

/**
 * @swagger
 * /payments:
 *   post:
 *     summary: Create a payment record (admin)
 *     tags: [Payments]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [subscriptionId, amount, method]
 *             properties:
 *               subscriptionId: { type: string }
 *               amount: { type: number }
 *               method: { type: string }
 *               transactionId: { type: string }
 *     responses:
 *       201:
 *         description: Payment created
 */
router.post('/', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), logAdminAction('CREATE', 'Payment'), controller.createPayment);

/**
 * @swagger
 * /payments/{id}/complete:
 *   patch:
 *     summary: Mark payment as completed
 *     tags: [Payments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Payment marked as completed
 */
router.patch('/:id/complete', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), logAdminAction('UPDATE', 'Payment'), controller.completePayment);

/**
 * @swagger
 * /payments/{id}/fail:
 *   patch:
 *     summary: Mark payment as failed
 *     tags: [Payments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Payment marked as failed
 */
router.patch('/:id/fail', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), logAdminAction('UPDATE', 'Payment'), controller.failPayment);

/**
 * @swagger
 * /payments/{id}/refund:
 *   patch:
 *     summary: Refund a payment
 *     tags: [Payments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Payment refunded
 */
router.patch('/:id/refund', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), logAdminAction('REFUND', 'Payment'), controller.refundPayment);

module.exports = router;
