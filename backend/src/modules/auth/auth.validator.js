const Joi = require('joi');
const { emailField, phoneField, passwordField, nameField } = require('../../common/validators/commonSchemas');

const registerClientSchema = {
  body: Joi.object({
    email: emailField.required(),
    phone: phoneField.optional(),
    password: passwordField.required(),
    firstName: nameField.optional(),
    lastName: nameField.optional(),
    countryId: Joi.string().uuid().optional(),
  }),
};

const registerLawyerSchema = {
  body: Joi.object({
    email: emailField.required(),
    phone: phoneField.optional(),
    password: passwordField.required(),
    firstName: nameField.optional(),
    lastName: nameField.optional(),
    countryId: Joi.string().uuid().optional(),
  }),
};

const loginSchema = {
  body: Joi.object({
    email: emailField.required(),
    password: Joi.string().required(),
  }),
};

const refreshTokenSchema = {
  body: Joi.object({
    refreshToken: Joi.string().required(),
  }),
};

const sendOtpSchema = {
  body: Joi.object({
    email: emailField.optional(),
    phone: phoneField.optional(),
    purpose: Joi.string().valid('VERIFICATION', 'PASSWORD_RESET').default('VERIFICATION'),
  }).or('email', 'phone'),
};

const verifyOtpSchema = {
  body: Joi.object({
    email: emailField.optional(),
    phone: phoneField.optional(),
    code: Joi.string().length(6).required(),
    purpose: Joi.string().valid('VERIFICATION', 'PASSWORD_RESET').default('VERIFICATION'),
  }).or('email', 'phone'),
};

const forgotPasswordSchema = {
  body: Joi.object({
    email: emailField.required(),
  }),
};

const resetPasswordSchema = {
  body: Joi.object({
    email: emailField.required(),
    code: Joi.string().length(6).required(),
    newPassword: passwordField.required(),
  }),
};

const changePasswordSchema = {
  body: Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: passwordField.required(),
  }),
};

module.exports = {
  registerClientSchema,
  registerLawyerSchema,
  loginSchema,
  refreshTokenSchema,
  sendOtpSchema,
  verifyOtpSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
};

