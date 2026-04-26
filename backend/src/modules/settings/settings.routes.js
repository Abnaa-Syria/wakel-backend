const router = require('express').Router();
const { authenticate, authorize } = require('../../middlewares/auth');
const { ROLES } = require('../../common/constants');
const { logAdminAction } = require('../../middlewares/adminLogger');
const controller = require('./settings.controller');

/**
 * @swagger
 * /settings:
 *   get:
 *     summary: Get all system settings
 *     tags: [Settings]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of all settings
 */
router.get('/', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), controller.getAllSettings);

/**
 * @swagger
 * /settings/group/{group}:
 *   get:
 *     summary: Get settings by group
 *     tags: [Settings]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: group
 *         required: true
 *         schema: { type: string }
 *         description: Settings group name (e.g. general, homepage, email)
 *     responses:
 *       200:
 *         description: Settings for the given group
 */
router.get('/group/:group', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), controller.getSettingsByGroup);

/**
 * @swagger
 * /settings/{key}:
 *   get:
 *     summary: Get a specific setting by key
 *     tags: [Settings]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: key
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Setting value
 *       404:
 *         description: Setting not found
 */
router.get('/:key', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), controller.getSettingByKey);

/**
 * @swagger
 * /settings/bulk:
 *   put:
 *     summary: Bulk upsert settings
 *     tags: [Settings]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [settings]
 *             properties:
 *               settings:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     key: { type: string }
 *                     value: { type: string }
 *                     group: { type: string }
 *                     description: { type: string }
 *     responses:
 *       200:
 *         description: Settings updated
 */
router.put('/bulk', authenticate, authorize(ROLES.SUPER_ADMIN), logAdminAction('BULK_UPDATE', 'Setting'), controller.bulkUpsertSettings);

/**
 * @swagger
 * /settings/{key}:
 *   put:
 *     summary: Create or update a setting
 *     tags: [Settings]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: key
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [value]
 *             properties:
 *               value: { type: string }
 *               group: { type: string }
 *               description: { type: string }
 *     responses:
 *       200:
 *         description: Setting saved
 */
router.put('/:key', authenticate, authorize(ROLES.SUPER_ADMIN), logAdminAction('UPSERT', 'Setting'), controller.upsertSetting);

/**
 * @swagger
 * /settings/{key}:
 *   delete:
 *     summary: Delete a setting
 *     tags: [Settings]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: key
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Setting deleted
 */
router.delete('/:key', authenticate, authorize(ROLES.SUPER_ADMIN), logAdminAction('DELETE', 'Setting'), controller.deleteSetting);

module.exports = router;
