const router = require('express').Router();
const c = require('./faqs.controller');
const { authenticate, authorize } = require('../../middlewares/auth');
const { ROLES } = require('../../common/constants');

/**
 * @swagger
 * /faqs/public:
 *   get:
 *     summary: List published FAQs (public)
 *     tags: [FAQs]
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/PageSizeParam'
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Paginated list of published FAQs
 */
router.get('/public', c.listPublic);

/**
 * @swagger
 * /faqs:
 *   get:
 *     summary: List all FAQs (admin)
 *     tags: [FAQs, Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/PageSizeParam'
 *       - $ref: '#/components/parameters/SearchParam'
 *     responses:
 *       200:
 *         description: Paginated list of all FAQs
 */
router.get('/', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.list);

/**
 * @swagger
 * /faqs/{id}:
 *   get:
 *     summary: Get FAQ by ID (admin)
 *     tags: [FAQs, Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: FAQ details
 */
router.get('/:id', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.getById);

/**
 * @swagger
 * /faqs:
 *   post:
 *     summary: Create a new FAQ (admin)
 *     tags: [FAQs, Admin]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [questionEn, questionAr, answerEn, answerAr]
 *             properties:
 *               questionEn: { type: string }
 *               questionAr: { type: string }
 *               answerEn: { type: string }
 *               answerAr: { type: string }
 *               category: { type: string }
 *               sortOrder: { type: integer }
 *               isPublished: { type: boolean }
 *     responses:
 *       201:
 *         description: FAQ created
 */
router.post('/', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.create);

/**
 * @swagger
 * /faqs/{id}:
 *   put:
 *     summary: Update a FAQ (admin)
 *     tags: [FAQs, Admin]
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
 *               questionEn: { type: string }
 *               questionAr: { type: string }
 *               answerEn: { type: string }
 *               answerAr: { type: string }
 *               category: { type: string }
 *               sortOrder: { type: integer }
 *               isPublished: { type: boolean }
 *     responses:
 *       200:
 *         description: FAQ updated
 */
router.put('/:id', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.update);

/**
 * @swagger
 * /faqs/{id}:
 *   delete:
 *     summary: Delete a FAQ (admin)
 *     tags: [FAQs, Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: FAQ deleted
 */
router.delete('/:id', authenticate, authorize(ROLES.SUPER_ADMIN), c.delete);

module.exports = router;
