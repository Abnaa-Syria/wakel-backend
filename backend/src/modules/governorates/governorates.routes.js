const router = require('express').Router();
const c = require('./governorates.controller');
const { authenticate, authorize } = require('../../middlewares/auth');
const { ROLES } = require('../../common/constants');

/**
 * @swagger
 * /governorates:
 *   get:
 *     summary: List all governorates
 *     tags: [Governorates]
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/PageSizeParam'
 *       - $ref: '#/components/parameters/SearchParam'
 *       - in: query
 *         name: countryId
 *         schema: { type: string }
 *         description: Filter by country ID
 *     responses:
 *       200:
 *         description: Paginated list of governorates
 */
router.get('/', c.list);

/**
 * @swagger
 * /governorates/{id}:
 *   get:
 *     summary: Get governorate by ID
 *     tags: [Governorates]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Governorate details
 *       404:
 *         description: Not found
 */
router.get('/:id', c.getById);

/**
 * @swagger
 * /governorates:
 *   post:
 *     summary: Create a new governorate
 *     tags: [Governorates]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nameEn, nameAr, countryId]
 *             properties:
 *               nameEn: { type: string }
 *               nameAr: { type: string }
 *               countryId: { type: string }
 *               isActive: { type: boolean }
 *               sortOrder: { type: integer }
 *     responses:
 *       201:
 *         description: Governorate created
 */
router.post('/', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.create);

/**
 * @swagger
 * /governorates/{id}:
 *   put:
 *     summary: Update a governorate
 *     tags: [Governorates]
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
 *             properties:
 *               nameEn: { type: string }
 *               nameAr: { type: string }
 *               countryId: { type: string }
 *               isActive: { type: boolean }
 *               sortOrder: { type: integer }
 *     responses:
 *       200:
 *         description: Governorate updated
 */
router.put('/:id', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.update);

/**
 * @swagger
 * /governorates/{id}:
 *   delete:
 *     summary: Delete a governorate
 *     tags: [Governorates]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Governorate deleted
 */
router.delete('/:id', authenticate, authorize(ROLES.SUPER_ADMIN), c.delete);

module.exports = router;
