'use strict';

const { Pool } = require('pg');
const { crearDatosVacios, normalizarDatos } = require('./fileStore');

const TABLA = 'public.biblioteca_app_state';

function crearPostgresStore(connectionString, dependencias = {}) {
  const pool = dependencias.pool || new Pool({
    connectionString,
    // Supabase's sslmode=require encrypts traffic but does not validate its certificate chain.
    ssl: { rejectUnauthorized: false },
    max: 1,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 10000,
  });
  let inicializacion;

  async function preparar() {
    if (!inicializacion) {
      inicializacion = (async () => {
        await pool.query(`
          CREATE TABLE IF NOT EXISTS ${TABLA} (
            id SMALLINT PRIMARY KEY CHECK (id = 1),
            state JSONB NOT NULL
          )
        `);
        await pool.query(
          `INSERT INTO ${TABLA} (id, state) VALUES (1, $1::jsonb) ON CONFLICT (id) DO NOTHING`,
          [JSON.stringify(crearDatosVacios())],
        );
      })().catch((error) => {
        inicializacion = null;
        throw error;
      });
    }
    return inicializacion;
  }

  async function leer() {
    await preparar();
    const resultado = await pool.query(`SELECT state FROM ${TABLA} WHERE id = 1`);
    if (!resultado.rows[0]) throw new Error('No se encontró el estado persistente de la aplicación.');
    return normalizarDatos(resultado.rows[0].state);
  }

  async function actualizar(fn) {
    await preparar();
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const resultado = await client.query(`SELECT state FROM ${TABLA} WHERE id = 1 FOR UPDATE`);
      if (!resultado.rows[0]) throw new Error('No se encontró el estado persistente de la aplicación.');
      const datos = normalizarDatos(resultado.rows[0].state);
      const valor = await fn(datos);
      await client.query(`UPDATE ${TABLA} SET state = $1::jsonb WHERE id = 1`, [JSON.stringify(datos)]);
      await client.query('COMMIT');
      return valor;
    } catch (error) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        throw new AggregateError([error, rollbackError], 'Falló la actualización y también la reversión de la transacción.');
      }
      throw error;
    } finally {
      client.release();
    }
  }

  return { leer, actualizar, cerrar: () => pool.end(), tipo: 'postgresql' };
}

module.exports = { crearPostgresStore };
