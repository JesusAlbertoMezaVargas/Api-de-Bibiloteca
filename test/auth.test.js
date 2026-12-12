'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { createApp } = require('../src/createApp');

async function iniciar() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'biblioteca-'));
  const dataFile = path.join(dir, 'datos.json');
  const app = createApp({ nodeEnv: 'test', dataFile });
  const server = await new Promise((resolve) => { const s = app.listen(0, () => resolve(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  const pedir = (url, { method = 'GET', body, cookie } = {}) => fetch(base + url, {
    method, headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { pedir, dataFile, cerrar: async () => { await new Promise((resolve) => server.close(resolve)); await fs.rm(dir, { recursive: true, force: true }); } };
}
const ANA = { nombre: 'Ana López', email: 'Ana@Correo.com', password: 'Segura#123' };
const cookieDe = (res) => (res.headers.get('set-cookie') || '').split(';')[0];

test('Registro, sesión y preferencias persisten en archivo JSON', async () => {
  const { pedir, dataFile, cerrar } = await iniciar();
  try {
    const registro = await pedir('/api/auth/registro', { method: 'POST', body: ANA });
    assert.equal(registro.status, 201);
    assert.equal((await registro.json()).usuario.email, 'ana@correo.com');
    const cookie = cookieDe(registro);
    assert.match(registro.headers.get('set-cookie'), /HttpOnly/);
    const preferencias = await pedir('/api/preferencias', { cookie });
    assert.equal(preferencias.status, 200);
    const guardadas = { tamanoLetra: 'muy_grande', tema: 'oscuro', audioAutomatico: true, velocidadVoz: 1.25 };
    assert.equal((await pedir('/api/preferencias', { method: 'PUT', body: guardadas, cookie })).status, 200);
    const db = JSON.parse(await fs.readFile(dataFile, 'utf8'));
    assert.equal(Object.values(db.usuarios)[0].password_hash.startsWith('scrypt$'), true);
    assert.deepEqual(Object.values(db.preferencias)[0], guardadas);
    assert.ok(Object.keys(db.sesiones)[0]);
    assert.equal(JSON.stringify(db).includes(cookie.split('=')[1]), false);
    assert.equal((await pedir('/api/auth/logout', { method: 'POST', cookie })).status, 204);
    assert.equal((await pedir('/api/auth/yo', { cookie })).status, 401);
  } finally { await cerrar(); }
});

test('El registro impide duplicar el correo sin distinguir mayúsculas', async () => {
  const { pedir, cerrar } = await iniciar();
  try {
    assert.equal((await pedir('/api/auth/registro', { method: 'POST', body: ANA })).status, 201);
    const repetido = await pedir('/api/auth/registro', { method: 'POST', body: { ...ANA, email: 'ana@correo.com' } });
    assert.equal(repetido.status, 409);
  } finally { await cerrar(); }
});
