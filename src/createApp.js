'use strict';
const path = require('node:path');
const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const { loadConfig } = require('./config');
const requestId = require('./middleware/requestId');
const { createLimiters } = require('./middleware/rateLimit');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const { crearFileStore } = require('./fileStore');
const { crearPostgresStore } = require('./postgresStore');
const { crearAlmacen } = require('./almacen');
const { crearRequerirSesion } = require('./middleware/sesion');
const healthRouter = require('./routes/health');
const apiRouter = require('./routes/api');
const { crearAdminRouter } = require('./routes/admin');

/**
 * @param overrides     valores de configuración que reemplazan al .env (pruebas)
 * @param dependencias  { store, pgPool }: almacenes opcionales (principalmente pruebas)
 */
function configureApp(app, overrides = {}, dependencias = {}) {
  const cfg = loadConfig(process.env, overrides);
  const store = dependencias.store || (cfg.databaseUrl
    ? crearPostgresStore(cfg.databaseUrl, { pool: dependencias.pgPool })
    : crearFileStore(cfg.dataFile));
  const limiters = createLimiters(cfg);
  const almacen = crearAlmacen(store, cfg);
  const requerirSesion = crearRequerirSesion(almacen, cfg);
  app.disable('x-powered-by');
  if (cfg.trustProxy) app.set('trust proxy', 1);

  app.use(requestId);

  //  02: configuración inicial de Helmet (CSP, nosniff, frameAncestors) y X-Powered-By oculto
  // Cabeceras de seguridad. La política de contenido es estricta: solo recursos propios,
  // más Google Fonts para las tipografías del frontend.
  app.use(helmet({
    // En desarrollo se accede por HTTP desde una IP privada. Estos encabezados
    // requieren un origen seguro y generan avisos inútiles en la consola.
    crossOriginOpenerPolicy: cfg.isProduction ? { policy: 'same-origin' } : false,
    // Debe mantenerse constante en desarrollo y producción para que Chrome
    // agrupe todas las páginas del origen de forma uniforme.
    originAgentCluster: true,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
      },
    },
  }));

  // Frontend (HTML/CSS/JS con módulos ES) servido desde el mismo origen que la API.
  const publicDir = path.join(__dirname, '..', 'public');
  app.use(express.static(publicDir));
  app.get('/', (req, res) => {
    res.sendFile(path.join(publicDir, 'index.html'));
  });

  app.use(express.json({ limit: '20kb' }));
  app.use(cookieParser());

  //  02: ruta de salud GET /api/health
  // La ruta de salud va antes del límite global para que el monitoreo nunca se bloquee.
  app.use('/api', healthRouter({ almacenamiento: store.tipo || 'archivos' }));
  // si cumple 02: límite de intentos global para toda la API (express-rate-limit)
  app.use('/api', limiters.global);
  app.use('/api', crearAdminRouter({ cfg, store, rateLimiter: limiters.auth }));
  app.use('/api', apiRouter({ limiters, almacen, requerirSesion, cfg }));

  //  02: manejo uniforme de errores (404 + formato único { error: { code, message, details, requestId } })
  app.use(notFoundHandler);
  app.use(errorHandler);
  app.locals.config = cfg;
  app.locals.store = store;
  return app;
}

function createApp(overrides = {}, dependencias = {}) {
  return configureApp(express(), overrides, dependencias);
}

module.exports = { createApp, configureApp };
