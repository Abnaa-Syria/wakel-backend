const logger = require('../config/logger');
const { AppError } = require('../common/errors/AppError');
const config = require('../config');

/**
 * Global error handling middleware.
 * Catches all errors thrown in routes/services and returns standardized responses.
 */
function errorHandler(err, req, res, _next) {
  // Log the error
  logger.error('Error caught by global handler:', {
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
  });

  // Operational errors (thrown intentionally)
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors || [],
    });
  }

  // Prisma known errors
  if (err.code) {
    switch (err.code) {
      case 'P2002':
        return res.status(409).json({
          success: false,
          message: 'A record with this value already exists',
          errors: [{ field: err.meta?.target?.join(', ') || 'unknown', message: 'Duplicate value' }],
        });
      case 'P2025':
        return res.status(404).json({
          success: false,
          message: 'Record not found',
          errors: [],
        });
      case 'P2003':
        return res.status(400).json({
          success: false,
          message: 'Related record not found (foreign key constraint)',
          errors: [],
        });
      default:
        break;
    }
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid token',
      errors: [],
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Token has expired',
      errors: [],
    });
  }

  // Multer file upload errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'File size exceeds the allowed limit',
      errors: [],
    });
  }

  // Unknown / unexpected errors
  const statusCode = err.statusCode || 500;
  const message = config.env === 'production'
    ? 'Internal server error'
    : err.message || 'Internal server error';

  return res.status(statusCode).json({
    success: false,
    message,
    errors: config.env === 'production' ? [] : [{ stack: err.stack }],
  });
}

/**
 * 404 handler for unmatched routes.
 */
function notFoundHandler(req, res) {
  return res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
    errors: [],
  });
}

module.exports = { errorHandler, notFoundHandler };

