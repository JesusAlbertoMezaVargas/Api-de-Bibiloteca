'use strict';

// Vercel busca una importación directa de Express en el punto de entrada.
const express = require('express');
// Exporta solo la aplicación para que el runtime la reconozca como función/servidor.
module.exports = require('./createApp').createApp();
