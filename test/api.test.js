'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/createApp');
const { AppError } = require('../src/errors');
const { areas, servicios } = require('../src/data/datosPrueba');

async function iniciar() {
  const app = createApp({ nodeEnv: 'test', dataFile: 'data/test-api.json' });
  const server = await new Promise((resolve) => { const s = app.listen(0, () => resolve(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  return { pedir: (url) => fetch(base + url), cerrar: () => new Promise((resolve) => server.close(resolve)) };
}

test('GET /api/health informa que el servicio y el almacenamiento local están disponibles', async () => {
  const { pedir, cerrar } = await iniciar();
  try {
    const res = await pedir('/api/health');
    const json = await res.json();
    assert.equal(res.status, 200);
    assert.equal(json.estado, 'ok');
    assert.equal(json.almacenamiento, 'archivos');
    assert.ok(res.headers.get('x-request-id'));
  } finally { await cerrar(); }
});

test('El frontend y sus estilos se sirven desde el mismo origen', async () => {
  const { pedir, cerrar } = await iniciar();
  try {
    const css = await pedir('/css/styles.css');
    assert.equal(css.status, 200);
    assert.match(css.headers.get('content-type'), /text\/css/);
    assert.match(await css.text(), /:root/);
  } finally { await cerrar(); }
});

test('GET /api/site-config devuelve error si falla el almacenamiento', async () => {
  const app = createApp({ nodeEnv: 'test' }, {
    store: {
      leer: async () => { throw new AppError(503, 'ALMACEN_NO_DISPONIBLE', 'Almacenamiento no disponible.'); },
      actualizar: async () => {},
      tipo: 'postgresql',
    },
  });
  const server = await new Promise((resolve) => { const s = app.listen(0, () => resolve(s)); });

  try {
    const res = await fetch(`http://127.0.0.1:${server.address().port}/api/site-config`);
    const json = await res.json();
    assert.equal(res.status, 503);
    assert.equal(json.error.code, 'ALMACEN_NO_DISPONIBLE');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('El conjunto de demostración conserva las áreas, servicios y pasos existentes', () => {
  assert.equal(areas.length, 5);
  assert.equal(servicios.length, 23);
  assert.ok(servicios.every((servicio) => servicio.pasos.length >= 3));
});
