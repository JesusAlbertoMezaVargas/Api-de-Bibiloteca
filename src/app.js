'use strict';

// Vercel busca una importación directa de Express en el punto de entrada.
const express = require('express');
const { configureApp } = require('./createApp');

const app = express();
const handler = configureApp(app);

module.exports = handler;
module.exports.default = handler;
