const router = require('express').Router();
const c = require('./lawyerDocuments.controller');
const { authenticate, authorize } = require('../../middlewares/auth');
const { uploadDocument } = require('../../middlewares/upload');
const { ROLES } = require('../../common/constants');

/**
 * @swagger
 * /lawyer-documents:
 *   get:
 *     summary: List own lawyer documents
 *     tags: [Lawyer Documents]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of uploaded documents
 */
router.get('/', authenticate, authorize(ROLES.LAWYER), c.list);

/**
 * @swagger
 * /lawyer-documents:
 *   post:
 *     summary: Upload a lawyer document
 *     tags: [Lawyer Documents]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *               documentType:
 *                 type: string
 *                 enum: [BAR_CARD, NATIONAL_ID_FRONT, NATIONAL_ID_BACK, PASSPORT, LICENSE, OTHER]
 *               title:
 *                 type: string
 *     responses:
 *       201:
 *         description: Document uploaded
 */
router.post('/', authenticate, authorize(ROLES.LAWYER), uploadDocument('file'), c.upload);

/**
 * @swagger
 * /lawyer-documents/{id}:
 *   delete:
 *     summary: Delete a lawyer document
 *     tags: [Lawyer Documents]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Document deleted
 */
router.delete('/:id', authenticate, authorize(ROLES.LAWYER), c.delete);

module.exports = router;
