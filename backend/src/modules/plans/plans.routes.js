const router = require('express').Router();
const c = require('./plans.controller');
const { authenticate, authorize } = require('../../middlewares/auth');
const { ROLES } = require('../../common/constants');

/**
 * @swagger
 * /plans/public:
 *   get:
 *     summary: List active plans (public)
 *     tags: [Plans]
 *     responses:
 *       200:
 *         description: List of active plans with features
 */
router.get('/public', c.listPublic);

/**
 * @swagger
 * /plans:
 *   get:
 *     summary: List all plans (admin)
 *     tags: [Plans, Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/PageSizeParam'
 *     responses:
 *       200:
 *         description: Paginated list of plans
 */
router.get('/', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.list);

/**
 * @swagger
 * /plans/{id}:
 *   get:
 *     summary: Get plan by ID (admin)
 *     tags: [Plans, Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Plan details with features
 */
router.get('/:id', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.getById);

/**
 * @swagger
 * /plans:
 *   post:
 *     summary: Create a new plan (admin)
 *     tags: [Plans, Admin]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nameEn, nameAr, price, cycle]
 *             properties:
 *               nameEn: { type: string }
 *               nameAr: { type: string }
 *               descriptionEn: { type: string }
 *               descriptionAr: { type: string }
 *               price: { type: number }
 *               cycle: { type: string, enum: [MONTHLY, YEARLY] }
 *               isActive: { type: boolean }
 *               features:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     featureKey: { type: string }
 *                     featureNameEn: { type: string }
 *                     featureNameAr: { type: string }
 *                     featureValue: { type: string }
 *     responses:
 *       201:
 *         description: Plan created
 */
router.post('/', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.create);

/**
 * @swagger
 * /plans/{id}:
 *   put:
 *     summary: Update a plan (admin)
 *     tags: [Plans, Admin]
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
 *               descriptionEn: { type: string }
 *               descriptionAr: { type: string }
 *               price: { type: number }
 *               cycle: { type: string, enum: [MONTHLY, YEARLY] }
 *               isActive: { type: boolean }
 *               features: { type: array }
 *     responses:
 *       200:
 *         description: Plan updated
 */
router.put('/:id', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.update);

/**
 * @swagger
 * /plans/{id}:
 *   delete:
 *     summary: Delete a plan (admin)
 *     tags: [Plans, Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Plan deleted
 */
router.delete('/:id', authenticate, authorize(ROLES.SUPER_ADMIN), c.delete);

module.exports = router;
