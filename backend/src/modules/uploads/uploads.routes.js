const router = require('express').Router();
const { authenticate } = require('../../middlewares/auth');
const { uploadImage, uploadDocument, uploadVideo, uploadMultiple, getFileUrl } = require('../../middlewares/upload');
const ApiResponse = require('../../common/responses/ApiResponse');

/**
 * @swagger
 * /uploads/image:
 *   post:
 *     summary: Upload a single image
 *     tags: [Uploads]
 *     security: [{ BearerAuth: [] }]
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Image uploaded
 */
router.post('/image', authenticate, uploadImage('file'), (req, res) => {
  if (!req.file) return ApiResponse.error(res, { message: 'No file uploaded', statusCode: 400 });
  return ApiResponse.created(res, {
    data: { url: getFileUrl(req.file.path), fileName: req.file.originalname, size: req.file.size, mimeType: req.file.mimetype },
    message: 'Image uploaded successfully',
  });
});

router.post('/document', authenticate, uploadDocument('file'), (req, res) => {
  if (!req.file) return ApiResponse.error(res, { message: 'No file uploaded', statusCode: 400 });
  return ApiResponse.created(res, {
    data: { url: getFileUrl(req.file.path), fileName: req.file.originalname, size: req.file.size, mimeType: req.file.mimetype },
    message: 'Document uploaded successfully',
  });
});

router.post('/video', authenticate, uploadVideo('file'), (req, res) => {
  if (!req.file) return ApiResponse.error(res, { message: 'No file uploaded', statusCode: 400 });
  return ApiResponse.created(res, {
    data: { url: getFileUrl(req.file.path), fileName: req.file.originalname, size: req.file.size, mimeType: req.file.mimetype },
    message: 'Video uploaded successfully',
  });
});

router.post('/multiple', authenticate, uploadMultiple('files', 10, 'general'), (req, res) => {
  if (!req.files || req.files.length === 0) return ApiResponse.error(res, { message: 'No files uploaded', statusCode: 400 });
  const files = req.files.map((f) => ({ url: getFileUrl(f.path), fileName: f.originalname, size: f.size, mimeType: f.mimetype }));
  return ApiResponse.created(res, { data: files, message: `${files.length} files uploaded successfully` });
});

module.exports = router;

