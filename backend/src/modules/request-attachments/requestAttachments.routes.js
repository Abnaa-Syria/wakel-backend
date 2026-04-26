const router = require('express').Router();
const prisma = require('../../config/database');
const { authenticate, authorize } = require('../../middlewares/auth');
const { uploadMultiple, getFileUrl } = require('../../middlewares/upload');
const ApiResponse = require('../../common/responses/ApiResponse');
const { NotFoundError, ForbiddenError } = require('../../common/errors/AppError');
const { ROLES } = require('../../common/constants');

/**
 * @swagger
 * /request-attachments/{requestId}:
 *   post:
 *     summary: Upload attachments to a request
 *     tags: [Requests]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: requestId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               files:
 *                 type: array
 *                 items: { type: string, format: binary }
 *                 description: Up to 5 files
 *     responses:
 *       201:
 *         description: Attachments uploaded
 */
router.post('/:requestId', authenticate, authorize(ROLES.CLIENT), uploadMultiple('files', 5, 'request-attachments'), async (req, res, next) => {
  try {
    const client = await prisma.clientProfile.findUnique({ where: { userId: req.user.id } });
    const request = await prisma.legalRequest.findUnique({ where: { id: req.params.requestId } });
    if (!request) throw new NotFoundError('Request not found');
    if (request.clientProfileId !== client.id) throw new ForbiddenError('Not your request');

    const attachments = await Promise.all(
      (req.files || []).map((file) =>
        prisma.requestAttachment.create({
          data: { legalRequestId: request.id, fileUrl: getFileUrl(file.path), fileName: file.originalname, fileSize: file.size, mimeType: file.mimetype },
        })
      )
    );

    return ApiResponse.created(res, { data: attachments, message: `${attachments.length} attachments uploaded` });
  } catch (e) { next(e); }
});

/**
 * @swagger
 * /request-attachments/{requestId}:
 *   get:
 *     summary: List attachments for a request
 *     tags: [Requests]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: requestId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: List of attachments
 */
router.get('/:requestId', authenticate, async (req, res, next) => {
  try {
    const attachments = await prisma.requestAttachment.findMany({ where: { legalRequestId: req.params.requestId } });
    return ApiResponse.success(res, { data: attachments });
  } catch (e) { next(e); }
});

/**
 * @swagger
 * /request-attachments/{id}:
 *   delete:
 *     summary: Delete an attachment
 *     tags: [Requests]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Attachment deleted
 */
router.delete('/:id', authenticate, authorize(ROLES.CLIENT), async (req, res, next) => {
  try {
    const att = await prisma.requestAttachment.findUnique({ where: { id: req.params.id }, include: { legalRequest: true } });
    if (!att) throw new NotFoundError('Attachment not found');
    const client = await prisma.clientProfile.findUnique({ where: { userId: req.user.id } });
    if (att.legalRequest.clientProfileId !== client.id) throw new ForbiddenError('Not your attachment');
    await prisma.requestAttachment.delete({ where: { id: req.params.id } });
    return ApiResponse.success(res, { message: 'Attachment deleted' });
  } catch (e) { next(e); }
});

module.exports = router;
