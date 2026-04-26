const { ValidationError } = require('../errors/AppError');

/**
 * Express middleware factory that validates request data against a Joi schema.
 *
 * @param {object} schema - Joi schema object with optional keys: body, query, params
 * @returns {Function} Express middleware
 *
 * Usage:
 *   router.post('/route', validate({ body: myJoiSchema }), controller.method);
 */
function validate(schema) {
  return (req, res, next) => {
    const errors = [];

    for (const [source, joiSchema] of Object.entries(schema)) {
      if (!joiSchema) continue;

      const dataSource = req[source];
      const { error, value } = joiSchema.validate(dataSource, {
        abortEarly: false,
        stripUnknown: true,
        allowUnknown: false,
      });

      if (error) {
        const fieldErrors = error.details.map((detail) => ({
          field: detail.path.join('.'),
          message: detail.message.replace(/"/g, ''),
        }));
        errors.push(...fieldErrors);
      } else {
        // Replace request data with validated & stripped data
        req[source] = value;
      }
    }

    if (errors.length > 0) {
      throw new ValidationError('Validation failed', errors);
    }

    next();
  };
}

module.exports = validate;

