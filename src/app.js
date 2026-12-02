'use strict';

// Vercel detects src/app.js as the Express entry point and expects the app itself.
module.exports = require('./createApp').createApp();
