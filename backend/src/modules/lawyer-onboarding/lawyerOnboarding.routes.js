const router = require('express').Router();
const c = require('./lawyerOnboarding.controller');
const { authenticate, authorize } = require('../../middlewares/auth');
const { ROLES } = require('../../common/constants');

/**
 * @swagger
 * /lawyer-onboarding:
 *   get:
 *     summary: Get current onboarding state (Lawyer)
 *     tags: [Lawyer Onboarding]
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Onboarding state with completeness
 */
router.get('/', authenticate, authorize(ROLES.LAWYER), c.getState);

/**
 * @swagger
 * /lawyer-onboarding/step1:
 *   put:
 *     summary: Update onboarding step 1 - personal details
 *     tags: [Lawyer Onboarding]
 *     security: [{ BearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName: { type: string }
 *               lastName: { type: string }
 *               gender: { type: string, enum: [MALE, FEMALE] }
 *               dateOfBirth: { type: string, format: date }
 *               nationality: { type: string }
 *               phone: { type: string }
 *               alternativePhone: { type: string }
 *     responses:
 *       200:
 *         description: Step 1 saved
 */
router.put('/step1', authenticate, authorize(ROLES.LAWYER), c.updateStep1);

/**
 * @swagger
 * /lawyer-onboarding/step2:
 *   put:
 *     summary: Update onboarding step 2 - professional details
 *     tags: [Lawyer Onboarding]
 *     security: [{ BearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               barRegistrationNumber: { type: string }
 *               registrationGrade: { type: string }
 *               officeAddress: { type: string }
 *               officeTitle: { type: string }
 *               graduationYear: { type: integer }
 *               yearsOfExperience: { type: integer }
 *               governorateId: { type: string, format: uuid }
 *               areaId: { type: string, format: uuid }
 *               countryId: { type: string, format: uuid }
 *               specializationIds: { type: array, items: { type: string, format: uuid } }
 *     responses:
 *       200:
 *         description: Step 2 saved
 */
router.put('/step2', authenticate, authorize(ROLES.LAWYER), c.updateStep2);

router.get('/step3/validate', authenticate, authorize(ROLES.LAWYER), c.validateStep3);
router.get('/step4', authenticate, authorize(ROLES.LAWYER), c.getStep4);
router.get('/step5', authenticate, authorize(ROLES.LAWYER), c.getStep5);

/**
 * @swagger
 * /lawyer-onboarding/submit:
 *   post:
 *     summary: Submit onboarding for admin review
 *     tags: [Lawyer Onboarding]
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Submitted for review
 */
router.post('/submit', authenticate, authorize(ROLES.LAWYER), c.submit);

// Admin actions
router.post('/:id/approve', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.approve);
router.post('/:id/reject', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.reject);

module.exports = router;

