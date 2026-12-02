'use strict';
const { randomUUID } = require('node:crypto');
const { digestCorreo, digestToken } = require('./auth');

const PREFERENCIAS_INICIALES = { tamanoLetra: 'normal', tema: 'claro', audioAutomatico: false, velocidadVoz: 1 };
const publico = ({ id, nombre, email }) => ({ id, nombre, email });

function crearAlmacen(store, cfg) {
  const ttl = cfg.sessionTtlSeconds * 1000;
  return {
    registrarUsuario: ({ nombre, email, passwordHash }, token) => store.actualizar((db) => {
      const correo = digestCorreo(email, cfg.jwtSecret);
      if (db.correos[correo]) return null;
      const id = randomUUID();
      db.usuarios[id] = { id, nombre, email, password_hash: passwordHash, creado_en: new Date().toISOString() };
      db.correos[correo] = id;
      db.preferencias[id] = { ...PREFERENCIAS_INICIALES };
      db.sesiones[digestToken(token)] = { usuario_id: id, expira: Date.now() + ttl };
      return { id, nombre, email };
    }),
    buscarUsuarioPorCorreo: (email) => store.leer().then((db) => db.usuarios[db.correos[digestCorreo(email, cfg.jwtSecret)]] || null),
    actualizarPassword: (id, passwordHash) => store.actualizar((db) => { if (db.usuarios[id]) db.usuarios[id].password_hash = passwordHash; }),
    crearSesion: (usuarioId, token) => store.actualizar((db) => { db.sesiones[digestToken(token)] = { usuario_id: usuarioId, expira: Date.now() + ttl }; }),
    obtenerUsuarioDeSesion: (token) => store.actualizar((db) => {
      const key = digestToken(token), sesion = db.sesiones[key];
      if (!sesion || sesion.expira <= Date.now() || !db.usuarios[sesion.usuario_id]) { delete db.sesiones[key]; return null; }
      sesion.expira = Date.now() + ttl;
      return publico(db.usuarios[sesion.usuario_id]);
    }),
    cerrarSesion: (token) => store.actualizar((db) => { delete db.sesiones[digestToken(token)]; }),
    obtenerPreferencias: (id) => store.actualizar((db) => {
      if (!db.preferencias[id]) db.preferencias[id] = { ...PREFERENCIAS_INICIALES };
      return { ...PREFERENCIAS_INICIALES, ...db.preferencias[id] };
    }),
    guardarPreferencias: (id, prefs) => store.actualizar((db) => { db.preferencias[id] = { ...prefs }; return { ...prefs }; }),
  };
}
module.exports = { crearAlmacen, PREFERENCIAS_INICIALES };
