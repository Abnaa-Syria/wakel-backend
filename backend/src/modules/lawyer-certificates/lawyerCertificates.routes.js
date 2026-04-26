const router = require('express').Router();
const c = require('./lawyerCertificates.controller');
const { authenticate, authorize } = require('../../middlewares/auth');
const { ROLES } = require('../../common/constants');

/**
 * @swagger
 * /lawyer-certificates:
 *   get:
 *     summary: List own certificates
 *     tags: [Lawyer Certificates]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of certificates
 */
router.get('/', authenticate, authorize(ROLES.LAWYER), c.list);

/**
 * @swagger
 * /lawyer-certificates:
 *   post:
 *     summary: Add a certificate
 *     tags: [Lawyer Certificates]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, issuingOrganization]
 *             properties:
 *               title: { type: string }
 *               issuingOrganization: { type: string }
 *               issueDate: { type: string, format: date }
 *               expiryDate: { type: string, format: date }
 *               credentialUrl: { type: string }
 *     responses:
 *       201:
 *         description: Certificate added
 */
router.post('/', authenticate, authorize(ROLES.LAWYER), c.create);

/**
 * @swagger
 * /lawyer-certificates/{id}:
 *   put:
 *     summary: Update a certificate
 *     tags: [Lawyer Certificates]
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
 *               issuingOrganization: { type: string }
 *               issueDate: { type: string, format: date }
 *               expiryDate: { type: string, format: date }
 *               credentialUrl: { type: string }
 *     responses:
 *       200:
 *         description: Certificate updated
 */
router.put('/:id', authenticate, authorize(ROLES.LAWYER), c.update);

/**
 * @swagger
 * /lawyer-certificates/{id}:
 *   delete:
 *     summary: Delete a certificate
 *     tags: [Lawyer Certificates]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Certificate deleted
 */
router.delete('/:id', authenticate, authorize(ROLES.LAWYER), c.delete);

module.exports = router;
