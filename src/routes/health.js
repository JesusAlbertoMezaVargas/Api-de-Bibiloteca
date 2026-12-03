'use strict';
const { Router } = require('express');
const { version } = require('../../package.json');
module.exports = function healthRouter({ almacenamiento = 'archivos' } = {}) {
  const router = Router();
  router.get('/health', (_req, res) => res.json({ estado: 'ok', servicio: 'biblioteca-api', version, hora: new Date().toISOString(), uptimeSegundos: Math.round(process.uptime()), almacenamiento }));
  return router;
};
