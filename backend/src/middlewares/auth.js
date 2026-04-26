const jwt = require('jsonwebtoken');
const config = require('../config');
const prisma = require('../config/database');
const { UnauthorizedError, ForbiddenError } = require('../common/errors/AppError');

/**
 * Authentication middleware.
 * Verifies the JWT access token from the Authorization header.
 * Attaches the user to req.user on success.
 */
async function authenticate(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Access token is required');
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.jwt.accessSecret);

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        emailVerified: true,
        phoneVerified: true,
        countryId: true,
      },
    });

    if (!user) {
      throw new UnauthorizedError('User not found');
    }

    if (user.status === 'BANNED' || user.status === 'SUSPENDED') {
      throw new ForbiddenError('Your account has been suspended or banned');
    }

    if (user.deletedAt) {
      throw new UnauthorizedError('User account has been deleted');
    }

    req.user = user;
    next();
  } catch (error) {
    if (error instanceof UnauthorizedError || error instanceof ForbiddenError) {
      return next(error);
    }
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return next(error);
    }
    next(new UnauthorizedError('Authentication failed'));
  }
}

/**
 * Role-based authorization middleware factory.
 * Checks if the authenticated user has one of the allowed roles.
 *
 * Usage: authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN)
 */
function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new ForbiddenError('You do not have permission to perform this action'));
    }

    next();
  };
}

/**
 * Optional authentication middleware.
 * Attaches user to req.user if a valid token is present, otherwise continues.
 */
async function optionalAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.jwt.accessSecret);

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        phone: true,
        role: true,
        status: true,
      },
    });

    if (user && user.status !== 'BANNED' && user.status !== 'SUSPENDED') {
      req.user = user;
    }
  } catch {
    // Token invalid or expired — just continue without user
  }

  next();
}

module.exports = { authenticate, authorize, optionalAuth };

