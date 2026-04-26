const router = require('express').Router();
const c = require('./messages.controller');
const { authenticate } = require('../../middlewares/auth');

/**
 * @swagger
 * /messages/{conversationId}:
 *   get:
 *     summary: List messages in a conversation
 *     tags: [Messages]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema: { type: string }
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/PageSizeParam'
 *     responses:
 *       200:
 *         description: Paginated messages
 */
router.get('/:conversationId', authenticate, c.list);

/**
 * @swagger
 * /messages/{conversationId}:
 *   post:
 *     summary: Send a message in a conversation
 *     tags: [Messages]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [content]
 *             properties:
 *               content: { type: string }
 *     responses:
 *       201:
 *         description: Message sent
 */
router.post('/:conversationId', authenticate, c.send);

/**
 * @swagger
 * /messages/{conversationId}/read:
 *   post:
 *     summary: Mark all messages in a conversation as read
 *     tags: [Messages]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Messages marked as read
 */
router.post('/:conversationId/read', authenticate, c.markRead);

module.exports = router;
