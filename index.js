'use strict';
// Excalidraw whiteboard server.
// Serves the bundled web app and the built-in gateway on a single port.
const { createStaticServer } = require('./src/static');

const publicDir = process.env.PUBLIC_DIR || '/app/public';
const internalPort = Number(process.env.INDEX_INTERNAL_PORT || 18085);

createStaticServer(publicDir).listen(internalPort, '127.0.0.1', () => {
  require('./src/gateway');
});
