const router = require('express').Router();
const c = require('./specializations.controller');
const { authenticate, authorize } = require('../../middlewares/auth');
const { ROLES } = require('../../common/constants');

/**
 * @swagger
 * /specializations:
 *   get:
 *     summary: List all legal specializations
 *     tags: [Specializations]
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/PageSizeParam'
 *       - $ref: '#/components/parameters/SearchParam'
 *     responses:
 *       200:
 *         description: Paginated list of specializations
 */
router.get('/', c.list);

/**
 * @swagger
 * /specializations/{id}:
 *   get:
 *     summary: Get specialization by ID
 *     tags: [Specializations]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Specialization details
 *       404:
 *         description: Not found
 */
router.get('/:id', c.getById);

/**
 * @swagger
 * /specializations:
 *   post:
 *     summary: Create a new specialization
 *     tags: [Specializations]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nameEn, nameAr]
 *             properties:
 *               nameEn: { type: string }
 *               nameAr: { type: string }
 *               slug: { type: string }
 *               descriptionEn: { type: string }
 *               descriptionAr: { type: string }
 *               isActive: { type: boolean }
 *               sortOrder: { type: integer }
 *     responses:
 *       201:
 *         description: Specialization created
 */
router.post('/', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.create);

/**
 * @swagger
 * /specializations/{id}:
 *   put:
 *     summary: Update a specialization
 *     tags: [Specializations]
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
 *               slug: { type: string }
 *               descriptionEn: { type: string }
 *               descriptionAr: { type: string }
 *               isActive: { type: boolean }
 *               sortOrder: { type: integer }
 *     responses:
 *       200:
 *         description: Specialization updated
 */
router.put('/:id', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.update);

/**
 * @swagger
 * /specializations/{id}:
 *   delete:
 *     summary: Delete a specialization
 *     tags: [Specializations]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Specialization deleted
 */
router.delete('/:id', authenticate, authorize(ROLES.SUPER_ADMIN), c.delete);

module.exports = router;
