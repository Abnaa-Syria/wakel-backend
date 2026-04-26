const router = require('express').Router();
const clientsController = require('./clients.controller');
const { authenticate, authorize } = require('../../middlewares/auth');
const { ROLES } = require('../../common/constants');

/**
 * @swagger
 * /clients:
 *   get:
 *     summary: List all clients (Admin)
 *     tags: [Clients]
 *     security: [{ BearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/PageSizeParam'
 *       - $ref: '#/components/parameters/SearchParam'
 *     responses:
 *       200:
 *         description: Paginated list of clients
 */
router.get('/', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), clientsController.list);

/**
 * @swagger
 * /clients/me:
 *   get:
 *     summary: Get my client profile
 *     tags: [Clients]
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Client profile
 */
router.get('/me', authenticate, authorize(ROLES.CLIENT), clientsController.getMyProfile);

/**
 * @swagger
 * /clients/me:
 *   put:
 *     summary: Update my client profile
 *     tags: [Clients]
 *     security: [{ BearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName: { type: string }
 *               lastName: { type: string }
 *               governorateId: { type: string, format: uuid }
 *               areaId: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Profile updated
 */
router.put('/me', authenticate, authorize(ROLES.CLIENT), clientsController.updateMyProfile);

/**
 * @swagger
 * /clients/{id}:
 *   get:
 *     summary: Get client by ID (Admin)
 *     tags: [Clients]
 *     security: [{ BearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Client details
 */
router.get('/:id', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), clientsController.getById);

module.exports = router;

