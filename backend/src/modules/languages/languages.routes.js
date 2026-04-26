const router = require('express').Router();
const c = require('./languages.controller');
const { authenticate, authorize } = require('../../middlewares/auth');
const { ROLES } = require('../../common/constants');

/**
 * @swagger
 * /languages:
 *   get:
 *     summary: List all languages
 *     tags: [Languages]
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/PageSizeParam'
 *       - $ref: '#/components/parameters/SearchParam'
 *     responses:
 *       200:
 *         description: Paginated list of languages
 */
router.get('/', c.list);

/**
 * @swagger
 * /languages/{id}:
 *   get:
 *     summary: Get language by ID
 *     tags: [Languages]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Language details
 *       404:
 *         description: Not found
 */
router.get('/:id', c.getById);

/**
 * @swagger
 * /languages:
 *   post:
 *     summary: Create a new language
 *     tags: [Languages]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nameEn, nameAr, code]
 *             properties:
 *               nameEn: { type: string }
 *               nameAr: { type: string }
 *               code: { type: string }
 *               isActive: { type: boolean }
 *               sortOrder: { type: integer }
 *     responses:
 *       201:
 *         description: Language created
 */
router.post('/', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.create);

/**
 * @swagger
 * /languages/{id}:
 *   put:
 *     summary: Update a language
 *     tags: [Languages]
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
 *               code: { type: string }
 *               isActive: { type: boolean }
 *               sortOrder: { type: integer }
 *     responses:
 *       200:
 *         description: Language updated
 */
router.put('/:id', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.update);

/**
 * @swagger
 * /languages/{id}:
 *   delete:
 *     summary: Delete a language
 *     tags: [Languages]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Language deleted
 */
router.delete('/:id', authenticate, authorize(ROLES.SUPER_ADMIN), c.delete);

module.exports = router;
