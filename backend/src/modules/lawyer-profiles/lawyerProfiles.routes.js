const router = require('express').Router();
const c = require('./lawyerProfiles.controller');
const { authenticate, authorize, optionalAuth } = require('../../middlewares/auth');
const { ROLES } = require('../../common/constants');

/**
 * @swagger
 * /lawyer-profiles/public:
 *   get:
 *     summary: List public lawyer profiles
 *     tags: [Lawyers]
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/PageSizeParam'
 *       - $ref: '#/components/parameters/SearchParam'
 *       - in: query
 *         name: specializationId
 *         schema: { type: string }
 *       - in: query
 *         name: governorateId
 *         schema: { type: string }
 *       - in: query
 *         name: areaId
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Paginated list of public lawyer profiles
 */
router.get('/public', c.listPublic);

/**
 * @swagger
 * /lawyer-profiles/public/{idOrSlug}:
 *   get:
 *     summary: Get a public lawyer profile by ID or slug
 *     tags: [Lawyers]
 *     parameters:
 *       - in: path
 *         name: idOrSlug
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Public lawyer profile
 *       404:
 *         description: Lawyer not found
 */
router.get('/public/:idOrSlug', optionalAuth, c.getPublic);

/**
 * @swagger
 * /lawyer-profiles/me:
 *   get:
 *     summary: Get own lawyer profile
 *     tags: [Lawyers]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Own lawyer profile
 */
router.get('/me', authenticate, authorize(ROLES.LAWYER), c.getOwn);

/**
 * @swagger
 * /lawyer-profiles/me:
 *   put:
 *     summary: Update own lawyer profile
 *     tags: [Lawyers]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               displayName: { type: string }
 *               professionalTitle: { type: string }
 *               bio: { type: string }
 *               officeAddress: { type: string }
 *               yearsOfExperience: { type: integer }
 *               consultationPriceFrom: { type: number }
 *               socialLinks: { type: object }
 *     responses:
 *       200:
 *         description: Profile updated
 */
router.put('/me', authenticate, authorize(ROLES.LAWYER), c.updateProfile);

/**
 * @swagger
 * /lawyer-profiles/me/visibility:
 *   put:
 *     summary: Update profile visibility settings
 *     tags: [Lawyers]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               showPhone: { type: boolean }
 *               showEmail: { type: boolean }
 *               showAddress: { type: boolean }
 *     responses:
 *       200:
 *         description: Visibility settings updated
 */
router.put('/me/visibility', authenticate, authorize(ROLES.LAWYER), c.updateVisibility);

module.exports = router;
