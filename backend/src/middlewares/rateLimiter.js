const rateLimit = require('express-rate-limit');
const config = require('../config');

const isDev = config.env === 'development';

/**
 * General API rate limiter.
 * Relaxed in development, strict in production.
 */
const generalLimiter = rateLimit({
  windowMs: isDev ? 60 * 1000 : config.rateLimit.windowMs,         // dev: 1 min, prod: 15 min
  max: isDev ? 1000 : config.rateLimit.maxRequests,                 // dev: 1000, prod: 100
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests, please try again later',
    errors: [],
  },
});

/**
 * Strict rate limiter for auth-sensitive endpoints (login, OTP, password reset).
 */
const authLimiter = rateLimit({
  windowMs: isDev ? 60 * 1000 : config.rateLimit.authWindowMs,     // dev: 1 min, prod: 15 min
  max: isDev ? 100 : config.rateLimit.authMaxRequests,              // dev: 100, prod: 20
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again later',
    errors: [],
  },
});

/**
 * Very strict limiter for OTP endpoints.
 */
const otpLimiter = rateLimit({
  windowMs: isDev ? 60 * 1000 : 60 * 1000,
  max: isDev ? 50 : 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many OTP requests, please wait before trying again',
    errors: [],
  },
});

module.exports = { generalLimiter, authLimiter, otpLimiter };
