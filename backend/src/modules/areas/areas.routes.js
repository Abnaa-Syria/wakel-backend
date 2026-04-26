const router = require('express').Router();
const c = require('./areas.controller');
const { authenticate, authorize } = require('../../middlewares/auth');
const { ROLES } = require('../../common/constants');

/**
 * @swagger
 * /areas:
 *   get:
 *     summary: List all areas
 *     tags: [Areas]
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/PageSizeParam'
 *       - $ref: '#/components/parameters/SearchParam'
 *       - in: query
 *         name: governorateId
 *         schema: { type: string }
 *         description: Filter by governorate ID
 *     responses:
 *       200:
 *         description: Paginated list of areas
 */
router.get('/', c.list);

/**
 * @swagger
 * /areas/{id}:
 *   get:
 *     summary: Get area by ID
 *     tags: [Areas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Area details
 *       404:
 *         description: Area not found
 */
router.get('/:id', c.getById);

/**
 * @swagger
 * /areas:
 *   post:
 *     summary: Create a new area
 *     tags: [Areas]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nameEn, nameAr, governorateId]
 *             properties:
 *               nameEn: { type: string }
 *               nameAr: { type: string }
 *               governorateId: { type: string }
 *               isActive: { type: boolean }
 *               sortOrder: { type: integer }
 *     responses:
 *       201:
 *         description: Area created
 *       401:
 *         description: Unauthorized
 */
router.post('/', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.create);

/**
 * @swagger
 * /areas/{id}:
 *   put:
 *     summary: Update an area
 *     tags: [Areas]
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
 *               governorateId: { type: string }
 *               isActive: { type: boolean }
 *               sortOrder: { type: integer }
 *     responses:
 *       200:
 *         description: Area updated
 */
router.put('/:id', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.update);

/**
 * @swagger
 * /areas/{id}:
 *   delete:
 *     summary: Delete an area
 *     tags: [Areas]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Area deleted
 */
router.delete('/:id', authenticate, authorize(ROLES.SUPER_ADMIN), c.delete);

module.exports = router;
