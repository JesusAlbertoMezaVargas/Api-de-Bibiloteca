'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { crearPostgresStore } = require('../src/postgresStore');
const { createApp } = require('../src/createApp');

class FakePool {
  constructor() {
    this.state = null;
    this.commands = [];
  }

  async query(statement, values = []) {
    const sql = statement.trim().replace(/\s+/g, ' ');
    this.commands.push(sql);

    if (sql.startsWith('CREATE TABLE')) return { rows: [] };
    if (sql.startsWith('INSERT INTO')) {
      if (this.state === null) this.state = JSON.parse(values[0]);
      return { rows: [] };
    }
    if (sql.startsWith('SELECT state')) {
      const state = this.state === null ? null : JSON.parse(JSON.stringify(this.state));
      return { rows: state === null ? [] : [{ state }] };
    }
    if (sql.startsWith('UPDATE')) {
      this.state = JSON.parse(values[0]);
      return { rows: [] };
    }
    if (['BEGIN', 'COMMIT', 'ROLLBACK'].includes(sql)) return { rows: [] };
    throw new Error(`Consulta no esperada en la prueba: ${sql}`);
  }

  async connect() {
    return {
      query: (statement, values) => this.query(statement, values),
      release() {},
    };
  }

  async end() {}
}

test('El almacén PostgreSQL persiste el estado y revierte actualizaciones fallidas', async () => {
  const pool = new FakePool();
  const store = crearPostgresStore('postgresql://test', { pool });
  const otroStore = crearPostgresStore('postgresql://test', { pool });

  try {
    const resultado = await store.actualizar((db) => {
      db.sitio = { modo: 'navideno' };
      return 'guardado';
    });

    assert.equal(resultado, 'guardado');
    assert.deepEqual((await otroStore.leer()).sitio, { modo: 'navideno' });
    await assert.rejects(
      store.actualizar((db) => {
        db.sitio = { modo: 'oscuro' };
        throw new Error('fallo simulado');
      }),
      /fallo simulado/,
    );
    assert.deepEqual((await otroStore.leer()).sitio, { modo: 'navideno' });
    assert.ok(pool.commands.includes('COMMIT'));
    assert.ok(pool.commands.includes('ROLLBACK'));
  } finally {
    await store.cerrar();
  }
});

test('La aplicación selecciona PostgreSQL cuando se configura DATABASE_URL', async () => {
  const pool = new FakePool();
  const app = createApp(
    { nodeEnv: 'test', databaseUrl: 'postgresql://test' },
    { pgPool: pool },
  );

  assert.equal(app.locals.store.tipo, 'postgresql');
  await app.locals.store.cerrar();
});
