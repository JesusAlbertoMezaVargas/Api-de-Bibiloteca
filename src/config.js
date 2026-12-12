'use strict';

const toNumber = (value, fallback) => {
  if (value === undefined || value === '') return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};
const MIN = 60 * 1000;

/**
 * Lee la configuración desde variables de entorno (archivo .env).
 * `overrides` permite sustituir valores en las pruebas.
 */
function loadConfig(env = process.env, overrides = {}) {
  const nodeEnv = env.NODE_ENV || 'development';

  const cfg = {
    nodeEnv,
    isProduction: nodeEnv === 'production',
    // Escucha en todas las interfaces para permitir acceso desde la red local.
    host: env.HOST || '0.0.0.0',
    port: toNumber(env.PORT, 3000),
    tlsKeyPath: env.TLS_KEY_PATH || '',
    tlsCertPath: env.TLS_CERT_PATH || '',
    trustProxy: env.TRUST_PROXY === 'true',
    databaseUrl: env.DATABASE_URL || '',
    dataFile: env.DATA_FILE || (env.VERCEL
      ? require('node:path').join(require('node:os').tmpdir(), 'biblioteca-app-data.json')
      : require('node:path').join(__dirname, '..', 'data', 'app-data.json')),
    // Secreto HMAC con el que se indexan los correos (no se usa JWT: la sesión es un token opaco).
    jwtSecret: env.JWT_SECRET || '',
    // Vigencias: la sesión dura 30 min y se renueva con cada uso; el pase QR, 4 h.
    sessionTtlSeconds: toNumber(env.SESSION_TTL_SECONDS, 1800),
    qrPassMs: toNumber(env.QR_PASS_MIN, 240) * MIN,
    rateGlobalMax: toNumber(env.RATE_GLOBAL_MAX, 100),
    rateGlobalWindowMs: toNumber(env.RATE_GLOBAL_WINDOW_MIN, 15) * MIN,
    rateAuthMax: toNumber(env.RATE_AUTH_MAX, 10),
    rateAuthWindowMs: toNumber(env.RATE_AUTH_WINDOW_MIN, 15) * MIN,
    adminPassword: env.ADMIN_PASSWORD || '',
    adminSessionTtlSeconds: toNumber(env.ADMIN_SESSION_TTL_SECONDS, 4 * 60 * 60),
    ...overrides,
  };

  if (Boolean(cfg.tlsKeyPath) !== Boolean(cfg.tlsCertPath)) {
    throw new Error('TLS_KEY_PATH y TLS_CERT_PATH deben configurarse juntos.');
  }
  if (cfg.isProduction && cfg.jwtSecret.length < 32) {
    throw new Error('JWT_SECRET es obligatorio en producción y debe tener al menos 32 caracteres.');
  }
  if (cfg.adminPassword && (cfg.adminPassword.length < 16 || cfg.adminPassword.length > 200)) {
    throw new Error('ADMIN_PASSWORD debe tener entre 16 y 200 caracteres.');
  }
  if (cfg.adminSessionTtlSeconds < 60 || cfg.adminSessionTtlSeconds > 604800) {
    throw new Error('ADMIN_SESSION_TTL_SECONDS debe estar entre 60 y 604800 segundos.');
  }
  if (!cfg.jwtSecret) cfg.jwtSecret = 'solo-para-desarrollo-no-usar-en-produccion';
  return cfg;
}

module.exports = { loadConfig };
