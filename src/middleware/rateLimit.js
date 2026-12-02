'use strict';
const rateLimit = require('express-rate-limit');
const { AppError } = require('../errors');
function handler(req, res, next) {
  const retry = Number(res.getHeader('Retry-After')) || undefined;
  next(new AppError(429, 'DEMASIADOS_INTENTOS', 'Hiciste demasiados intentos. Espera unos minutos e inténtalo de nuevo.', retry ? { reintentarEnSegundos: retry } : undefined));
}
function createLimiters(cfg) {
  const base = { standardHeaders: 'draft-7', legacyHeaders: false, handler };
  return {
    global: rateLimit({ ...base, windowMs: cfg.rateGlobalWindowMs, limit: cfg.rateGlobalMax }),
    auth: rateLimit({ ...base, windowMs: cfg.rateAuthWindowMs, limit: cfg.rateAuthMax, skipSuccessfulRequests: true }),
  };
}
module.exports = { createLimiters };
