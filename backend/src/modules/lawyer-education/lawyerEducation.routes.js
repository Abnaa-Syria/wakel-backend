const router = require('express').Router();
const c = require('./lawyerEducation.controller');
const { authenticate, authorize } = require('../../middlewares/auth');
const { ROLES } = require('../../common/constants');

/**
 * @swagger
 * /lawyer-education:
 *   get:
 *     summary: List own education records
 *     tags: [Lawyer Education]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of education records
 */
router.get('/', authenticate, authorize(ROLES.LAWYER), c.list);

/**
 * @swagger
 * /lawyer-education:
 *   post:
 *     summary: Add an education record
 *     tags: [Lawyer Education]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [institution, degree]
 *             properties:
 *               institution: { type: string }
 *               degree: { type: string }
 *               fieldOfStudy: { type: string }
 *               startYear: { type: integer }
 *               endYear: { type: integer }
 *     responses:
 *       201:
 *         description: Education record added
 */
router.post('/', authenticate, authorize(ROLES.LAWYER), c.create);

/**
 * @swagger
 * /lawyer-education/{id}:
 *   put:
 *     summary: Update an education record
 *     tags: [Lawyer Education]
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
 *               institution: { type: string }
 *               degree: { type: string }
 *               fieldOfStudy: { type: string }
 *               startYear: { type: integer }
 *               endYear: { type: integer }
 *     responses:
 *       200:
 *         description: Education record updated
 */
router.put('/:id', authenticate, authorize(ROLES.LAWYER), c.update);

/**
 * @swagger
 * /lawyer-education/{id}:
 *   delete:
 *     summary: Delete an education record
 *     tags: [Lawyer Education]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Education record deleted
 */
router.delete('/:id', authenticate, authorize(ROLES.LAWYER), c.delete);

module.exports = router;
