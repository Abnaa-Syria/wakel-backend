const Joi = require('joi');

/**
 * Reusable Joi schemas shared across modules.
 */

const uuidParam = Joi.object({
  id: Joi.string().uuid().required(),
});

const paginationQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  pageSize: Joi.number().integer().min(1).max(100).default(20),
  sortBy: Joi.string().optional(),
  sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
  sort: Joi.string().optional(),
  search: Joi.string().allow('').optional(),
}).unknown(true);

const emailField = Joi.string().email().max(255).lowercase().trim();
const phoneField = Joi.string().pattern(/^\+?[0-9]{7,15}$/).messages({
  'string.pattern.base': 'Phone number must be a valid international format',
});
const passwordField = Joi.string().min(8).max(128);
const nameField = Joi.string().min(1).max(255).trim();

module.exports = {
  uuidParam,
  paginationQuery,
  emailField,
  phoneField,
  passwordField,
  nameField,
};

