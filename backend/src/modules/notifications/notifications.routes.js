const router = require('express').Router();
const c = require('./notifications.controller');
const { authenticate, authorize } = require('../../middlewares/auth');
const { ROLES } = require('../../common/constants');

/**
 * @swagger
 * /notifications:
 *   get:
 *     summary: List own notifications
 *     tags: [Notifications]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/PageSizeParam'
 *       - in: query
 *         name: isRead
 *         schema: { type: boolean }
 *         description: Filter by read status
 *     responses:
 *       200:
 *         description: Paginated list of notifications
 */
router.get('/', authenticate, c.list);

/**
 * @swagger
 * /notifications/{id}/read:
 *   post:
 *     summary: Mark a notification as read
 *     tags: [Notifications]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Notification marked as read
 */
router.post('/:id/read', authenticate, c.markAsRead);

/**
 * @swagger
 * /notifications/read-all:
 *   post:
 *     summary: Mark all notifications as read
 *     tags: [Notifications]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: All notifications marked as read
 */
router.post('/read-all', authenticate, c.markAllAsRead);

/**
 * @swagger
 * /notifications/broadcast:
 *   post:
 *     summary: Send a broadcast notification (admin)
 *     tags: [Notifications, Admin]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, message]
 *             properties:
 *               title: { type: string }
 *               message: { type: string }
 *               targetRole: { type: string, enum: [ALL, CLIENT, LAWYER], description: Target audience }
 *     responses:
 *       201:
 *         description: Broadcast sent
 */
router.post('/broadcast', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.broadcast);

module.exports = router;
