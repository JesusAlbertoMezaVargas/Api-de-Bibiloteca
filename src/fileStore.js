'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');

function crearDatosVacios() {
  return {
    usuarios: {},
    correos: {},
    sesiones: {},
    preferencias: {},
    adminSesiones: {},
    sitio: null,
    catalogo: null,
    metricas: {},
    eventos: [],
  };
}

function normalizarDatos(datos = {}) {
  return { ...crearDatosVacios(), ...datos };
}

function crearFileStore(filePath) {
  let cola = Promise.resolve();
  const ruta = path.resolve(filePath);
  async function leer() {
    try {
      const datos = JSON.parse(await fs.readFile(ruta, 'utf8'));
      return normalizarDatos(datos);
    } catch (error) {
      if (error.code === 'ENOENT') return crearDatosVacios();
      throw error;
    }
  }
  async function actualizar(fn) {
    const tarea = cola.then(async () => {
      const datos = await leer();
      const resultado = await fn(datos);
      await fs.mkdir(path.dirname(ruta), { recursive: true });
      const temporal = `${ruta}.${process.pid}.tmp`;
      await fs.writeFile(temporal, `${JSON.stringify(datos, null, 2)}\n`, { mode: 0o600 });
      await fs.rename(temporal, ruta);
      return resultado;
    });
    cola = tarea.catch(() => {});
    return tarea;
  }
  return { leer, actualizar, ruta, tipo: 'archivos' };
}

module.exports = { crearFileStore, crearDatosVacios, normalizarDatos };
