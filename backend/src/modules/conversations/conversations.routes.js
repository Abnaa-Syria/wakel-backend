const router = require('express').Router();
const c = require('./conversations.controller');
const { authenticate } = require('../../middlewares/auth');

/**
 * @swagger
 * /conversations:
 *   get:
 *     summary: List own conversations
 *     tags: [Conversations]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/PageSizeParam'
 *     responses:
 *       200:
 *         description: Paginated list of conversations
 */
router.get('/', authenticate, c.list);

/**
 * @swagger
 * /conversations/unread-count:
 *   get:
 *     summary: Get total unread message count
 *     tags: [Conversations]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Unread count
 */
router.get('/unread-count', authenticate, c.unreadCount);

/**
 * @swagger
 * /conversations/{id}:
 *   get:
 *     summary: Get conversation details with messages
 *     tags: [Conversations]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Conversation details
 *       404:
 *         description: Conversation not found
 */
router.get('/:id', authenticate, c.get);

/**
 * @swagger
 * /conversations:
 *   post:
 *     summary: Create a new conversation
 *     tags: [Conversations]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [participantId]
 *             properties:
 *               participantId: { type: string, description: ID of the other user }
 *               legalRequestId: { type: string, description: Optional related request }
 *               requestApplicationId: { type: string, description: Optional related application }
 *     responses:
 *       201:
 *         description: Conversation created
 */
router.post('/', authenticate, c.create);

module.exports = router;
