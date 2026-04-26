const prisma = require('../config/database');
const logger = require('../config/logger');

/**
 * Middleware factory that logs admin actions to the database.
 *
 * Usage:
 *   router.post('/route', authenticate, authorize('SUPER_ADMIN'), logAdminAction('CREATE', 'Lawyer'), controller.method);
 *
 * Or call logAction() directly from services:
 *   await logAction({ adminId, action, entity, entityId, details, req });
 */

function logAdminAction(action, entity) {
  return async (req, res, next) => {
    // Store the original json method to intercept the response
    const originalJson = res.json.bind(res);

    res.json = function (body) {
      // Log the action after response is sent
      if (req.user && body && body.success !== false) {
        const entityId = req.params.id || body?.data?.id || null;
        logAction({
          adminId: req.user.id,
          action,
          entity,
          entityId,
          details: { method: req.method, path: req.originalUrl },
          ipAddress: req.ip,
          userAgent: req.get('User-Agent'),
        }).catch((err) => logger.error('Failed to log admin action:', err));
      }
      return originalJson(body);
    };

    next();
  };
}

/**
 * Direct action logger function for use in services.
 */
async function logAction({ adminId, action, entity, entityId, details, ipAddress, userAgent }) {
  try {
    await prisma.adminActionLog.create({
      data: {
        adminId,
        action,
        entity,
        entityId,
        details: details || undefined,
        ipAddress: ipAddress || null,
        userAgent: userAgent || null,
      },
    });
  } catch (error) {
    logger.error('Failed to write admin action log:', error);
  }
}

module.exports = { logAdminAction, logAction };

