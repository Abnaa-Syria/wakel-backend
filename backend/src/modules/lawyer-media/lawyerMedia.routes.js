const router = require('express').Router();
const c = require('./lawyerMedia.controller');
const { authenticate, authorize } = require('../../middlewares/auth');
const { uploadImage, uploadVideo } = require('../../middlewares/upload');
const { ROLES } = require('../../common/constants');

/**
 * @swagger
 * /lawyer-media:
 *   get:
 *     summary: List own media files
 *     tags: [Lawyer Media]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of media files
 */
router.get('/', authenticate, authorize(ROLES.LAWYER), c.list);

/**
 * @swagger
 * /lawyer-media:
 *   post:
 *     summary: Upload media (image)
 *     tags: [Lawyer Media]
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
 *               title: { type: string }
 *               mediaType: { type: string, enum: [IMAGE, VIDEO] }
 *     responses:
 *       201:
 *         description: Media uploaded
 */
router.post('/', authenticate, authorize(ROLES.LAWYER), uploadImage('file'), c.create);

/**
 * @swagger
 * /lawyer-media/profile-image:
 *   post:
 *     summary: Upload/replace profile image
 *     tags: [Lawyer Media]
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
 *     responses:
 *       200:
 *         description: Profile image updated
 */
router.post('/profile-image', authenticate, authorize(ROLES.LAWYER), uploadImage('file'), c.uploadProfileImage);

/**
 * @swagger
 * /lawyer-media/{id}:
 *   put:
 *     summary: Update media metadata
 *     tags: [Lawyer Media]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string }
 *               sortOrder: { type: integer }
 *     responses:
 *       200:
 *         description: Media updated
 */
router.put('/:id', authenticate, authorize(ROLES.LAWYER), c.update);

/**
 * @swagger
 * /lawyer-media/{id}:
 *   delete:
 *     summary: Delete a media file
 *     tags: [Lawyer Media]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Media deleted
 */
router.delete('/:id', authenticate, authorize(ROLES.LAWYER), c.delete);

module.exports = router;
