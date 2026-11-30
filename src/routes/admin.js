'use strict';

const { Router } = require('express');
const { createHash, randomBytes, timingSafeEqual } = require('node:crypto');
const { AppError } = require('../errors');
const asyncHandler = require('../middleware/asyncHandler');
const { validate } = require('../middleware/validate');
const s = require('../schemas');

const COOKIE_ADMIN = 'app.admin';
const CLAVE_CONFIG = 'app:v1:sitio:configuracion';
const PREFIJO_SESION = 'app:v1:sitio:sesion-admin:';
const CONFIG_INICIAL = Object.freeze({
  modo: 'usuario',
  inicioTitulo: 'Te damos la bienvenida a la biblioteca',
  inicioTexto: 'Encuentra las áreas de la Biblioteca de la Alameda y aprende a usar sus servicios desde tu teléfono.',
  popup: { habilitado: false, titulo: '', texto: '', frecuencia: 'cada_visita' },
  servicioOverrides: {},
  actualizadoEn: '',
});

const digest = (value) => createHash('sha256').update(value).digest('hex');
const opcionesCookie = (cfg) => ({
  httpOnly: true,
  secure: cfg.isProduction,
  sameSite: 'strict',
  path: '/',
  maxAge: cfg.adminSessionTtlSeconds * 1000,
});
const opcionesBorrarCookie = (cfg) => {
  const opciones = opcionesCookie(cfg);
  delete opciones.maxAge;
  return opciones;
};

function crearAdminRouter({ cfg, redis, rateLimiter }) {
  const r = Router();

  async function leerConfiguracion() {
    if (!redis) return { ...CONFIG_INICIAL };
    const guardada = await redis.get(CLAVE_CONFIG);
    if (!guardada) return { ...CONFIG_INICIAL };
    try {
      const configuracion = { ...CONFIG_INICIAL, ...JSON.parse(guardada) };
      delete configuracion.nieveHabilitada;
      if (!['usuario', 'claro', 'oscuro', 'navideno', 'patrio', 'muertos', 'libro', 'ninos', 'halloween'].includes(configuracion.modo)) configuracion.modo = 'usuario';
      return configuracion;
    } catch {
      throw new AppError(500, 'CONFIGURACION_INVALIDA', 'La configuración guardada del sitio no se pudo leer.');
    }
  }

  const requerirAdmin = asyncHandler(async (req, res, next) => {
    const token = req.cookies?.[COOKIE_ADMIN];
    if (!token || !redis || !(await redis.get(`${PREFIJO_SESION}${digest(token)}`))) {
      res.clearCookie(COOKIE_ADMIN, opcionesBorrarCookie(cfg));
      throw new AppError(401, 'ADMIN_SESION_REQUERIDA', 'Inicia sesión en el panel de administración.');
    }
    next();
  });

  const validarOrigen = (req, _res, next) => {
    const origen = req.get('origin');
    const esperado = `${req.protocol}://${req.get('host')}`;
    if (!origen || origen !== esperado) {
      return next(new AppError(403, 'ORIGEN_INVALIDO', 'La solicitud no proviene de este sitio.'));
    }
    return next();
  };

  r.get('/site-config', asyncHandler(async (_req, res) => {
    try {
      res.json({ configuracion: await leerConfiguracion() });
    } catch (error) {
      if (error instanceof AppError) throw error;
      res.json({ configuracion: { ...CONFIG_INICIAL } });
    }
  }));

  r.post('/admin/login', rateLimiter, validarOrigen, validate(s.adminLogin), asyncHandler(async (req, res) => {
    if (!cfg.adminPassword) {
      throw new AppError(503, 'ADMIN_NO_CONFIGURADO', 'Configura ADMIN_PASSWORD en el archivo .env para habilitar el panel.');
    }
    if (!redis) throw new AppError(503, 'ALMACEN_NO_DISPONIBLE', 'Redis debe estar disponible para iniciar sesión como administrador.');
    const recibida = createHash('sha256').update(req.valid.body.password).digest();
    const esperada = createHash('sha256').update(cfg.adminPassword).digest();
    if (!timingSafeEqual(recibida, esperada)) {
      throw new AppError(401, 'CREDENCIALES_INVALIDAS', 'La contraseña de administración no es correcta.');
    }
    const token = randomBytes(32).toString('base64url');
    await redis.set(`${PREFIJO_SESION}${digest(token)}`, '1', 'EX', cfg.adminSessionTtlSeconds);
    res.cookie(COOKIE_ADMIN, token, opcionesCookie(cfg));
    res.json({ ok: true });
  }));

  r.post('/admin/logout', validarOrigen, asyncHandler(async (req, res) => {
    const token = req.cookies?.[COOKIE_ADMIN];
    if (token && redis) await redis.del(`${PREFIJO_SESION}${digest(token)}`);
    res.clearCookie(COOKIE_ADMIN, opcionesBorrarCookie(cfg));
    res.status(204).end();
  }));

  r.get('/admin/config', requerirAdmin, asyncHandler(async (_req, res) => {
    res.json({ configuracion: await leerConfiguracion() });
  }));

  r.put('/admin/config', validarOrigen, requerirAdmin, validate(s.configuracionSitio), asyncHandler(async (req, res) => {
    if (!redis) throw new AppError(503, 'ALMACEN_NO_DISPONIBLE', 'Redis no está disponible. No se pudieron guardar los cambios.');
    const anterior = await leerConfiguracion();
    const { servicio, ...cambios } = req.valid.body;
    const servicioOverrides = { ...anterior.servicioOverrides };
    if (servicio) servicioOverrides[servicio.id] = servicio;
    const configuracion = {
      ...anterior,
      ...cambios,
      servicioOverrides,
      actualizadoEn: new Date().toISOString(),
    };
    await redis.set(CLAVE_CONFIG, JSON.stringify(configuracion));
    res.json({ configuracion });
  }));

  r.delete('/admin/config/services/:id', validarOrigen, requerirAdmin, asyncHandler(async (req, res) => {
    if (!redis) throw new AppError(503, 'ALMACEN_NO_DISPONIBLE', 'Redis no está disponible.');
    const id = req.params.id;
    if (!/^[a-z0-9-]{2,40}$/.test(id)) throw new AppError(400, 'ID_INVALIDO', 'El identificador del servicio no es válido.');
    const configuracion = await leerConfiguracion();
    delete configuracion.servicioOverrides[id];
    configuracion.actualizadoEn = new Date().toISOString();
    await redis.set(CLAVE_CONFIG, JSON.stringify(configuracion));
    res.json({ configuracion });
  }));

  return r;
}

module.exports = { crearAdminRouter, CONFIG_INICIAL };
