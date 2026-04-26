const router = require('express').Router();
const c = require('./dashboardStats.controller');
const { authenticate, authorize } = require('../../middlewares/auth');
const { ROLES } = require('../../common/constants');

/**
 * @swagger
 * /dashboard-stats/overview:
 *   get:
 *     summary: Get dashboard overview statistics
 *     tags: [Dashboard Stats]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard overview (totals for clients, lawyers, requests, reviews, subscriptions, etc.)
 */
router.get('/overview', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.overview);

/**
 * @swagger
 * /dashboard-stats/monthly:
 *   get:
 *     summary: Get monthly statistics
 *     tags: [Dashboard Stats]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: months
 *         schema: { type: integer, default: 6 }
 *         description: Number of months of data to return
 *     responses:
 *       200:
 *         description: Monthly statistics
 */
router.get('/monthly', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), c.monthly);

module.exports = router;
