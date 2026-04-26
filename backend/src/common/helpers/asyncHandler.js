/**
 * Wraps an async route handler to automatically catch errors
 * and forward them to the Express error handler.
 *
 * Usage:
 *   router.get('/route', asyncHandler(controller.method));
 */
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;

