const router = require('express').Router();
const { authenticate, authorize } = require('../../middlewares/auth');
const { ROLES } = require('../../common/constants');
const controller = require('./adminActionLogs.controller');

/**
 * @swagger
 * /admin-logs:
 *   get:
 *     summary: List admin action logs
 *     tags: [Admin Logs]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/PageSizeParam'
 *       - in: query
 *         name: action
 *         schema: { type: string }
 *         description: Filter by action type
 *       - in: query
 *         name: entity
 *         schema: { type: string }
 *         description: Filter by entity type
 *       - in: query
 *         name: adminId
 *         schema: { type: string }
 *         description: Filter by admin user ID
 *     responses:
 *       200:
 *         description: Paginated list of admin action logs
 */
router.get('/', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), controller.getLogs);

/**
 * @swagger
 * /admin-logs/entities:
 *   get:
 *     summary: Get list of logged entity types
 *     tags: [Admin Logs]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of entity types
 */
router.get('/entities', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), controller.getEntities);

/**
 * @swagger
 * /admin-logs/actions:
 *   get:
 *     summary: Get list of logged action types
 *     tags: [Admin Logs]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of action types
 */
router.get('/actions', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), controller.getActions);

module.exports = router;
