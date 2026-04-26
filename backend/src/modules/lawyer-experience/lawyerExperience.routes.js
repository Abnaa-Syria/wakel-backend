const router = require('express').Router();
const c = require('./lawyerExperience.controller');
const { authenticate, authorize } = require('../../middlewares/auth');
const { ROLES } = require('../../common/constants');

/**
 * @swagger
 * /lawyer-experience:
 *   get:
 *     summary: List own experience records
 *     tags: [Lawyer Experience]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of experience records
 */
router.get('/', authenticate, authorize(ROLES.LAWYER), c.list);

/**
 * @swagger
 * /lawyer-experience:
 *   post:
 *     summary: Add an experience record
 *     tags: [Lawyer Experience]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, organization]
 *             properties:
 *               title: { type: string }
 *               organization: { type: string }
 *               description: { type: string }
 *               startDate: { type: string, format: date }
 *               endDate: { type: string, format: date }
 *               isCurrent: { type: boolean }
 *     responses:
 *       201:
 *         description: Experience record added
 */
router.post('/', authenticate, authorize(ROLES.LAWYER), c.create);

/**
 * @swagger
 * /lawyer-experience/{id}:
 *   put:
 *     summary: Update an experience record
 *     tags: [Lawyer Experience]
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
 *               title: { type: string }
 *               organization: { type: string }
 *               description: { type: string }
 *               startDate: { type: string, format: date }
 *               endDate: { type: string, format: date }
 *               isCurrent: { type: boolean }
 *     responses:
 *       200:
 *         description: Experience record updated
 */
router.put('/:id', authenticate, authorize(ROLES.LAWYER), c.update);

/**
 * @swagger
 * /lawyer-experience/{id}:
 *   delete:
 *     summary: Delete an experience record
 *     tags: [Lawyer Experience]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Experience record deleted
 */
router.delete('/:id', authenticate, authorize(ROLES.LAWYER), c.delete);

module.exports = router;
