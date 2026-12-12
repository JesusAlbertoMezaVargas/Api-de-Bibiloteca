'use strict';
const path = require('node:path');
const { crearFileStore } = require('../fileStore');
const { areas, servicios } = require('./datosPrueba');

async function sembrar() {
  const store = crearFileStore(process.env.DATA_FILE || path.join(__dirname, '..', '..', 'data', 'app-data.json'));
  await store.actualizar((db) => { db.catalogo = { areas, servicios, mapa: { imagen_url: '', ancho: 1280, alto: 900 } }; });
  console.log(`Datos de demostración guardados: ${areas.length} áreas y ${servicios.length} servicios.`);
}
sembrar().catch((error) => { console.error('No se pudieron guardar los datos:', error.message); process.exitCode = 1; });
