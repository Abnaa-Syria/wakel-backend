const router = require('express').Router();
const { authenticate, authorize } = require('../../middlewares/auth');
const { ROLES } = require('../../common/constants');
const ApiResponse = require('../../common/responses/ApiResponse');

/**
 * @swagger
 * /admin:
 *   get:
 *     summary: Admin hub - meta info and endpoint links
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Admin hub information with available endpoints
 */
router.get('/', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN), (req, res) => {
  return ApiResponse.success(res, {
    data: {
      message: 'Wakel Admin API',
      adminUser: { id: req.user.id, email: req.user.email, role: req.user.role },
      endpoints: {
        dashboard: '/api/v1/dashboard-stats/overview',
        users: '/api/v1/users',
        clients: '/api/v1/clients',
        lawyers: '/api/v1/lawyers',
        requests: '/api/v1/requests/admin/all',
        applications: '/api/v1/request-applications/admin/all',
        reviews: '/api/v1/reviews/admin/all',
        plans: '/api/v1/plans',
        subscriptions: '/api/v1/subscriptions/admin/all',
        faqs: '/api/v1/faqs',
        notifications: '/api/v1/notifications/broadcast',
        logs: '/api/v1/admin-logs',
        settings: '/api/v1/settings',
      },
    },
  });
});

module.exports = router;
