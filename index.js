'use strict';

const fs = require('fs');
const { spawn } = require('child_process');

const dataDir = process.env.DATA_DIR || '/app/data';
const port = process.env.INDEX_INTERNAL_PORT || '18084';

fs.mkdirSync(dataDir, { recursive: true });

const env = Object.assign({}, process.env, {
  UPTIME_KUMA_HOST: '127.0.0.1',
  UPTIME_KUMA_PORT: port,
  PORT: port,
  DATA_DIR: dataDir,
  NODE_ENV: 'production'
});

const app = spawn(process.execPath, ['server/server.js'], {
  cwd: '/app',
  env,
  stdio: 'inherit'
});

app.on('error', (error) => {
  console.error('[uptime-kuma] Failed to start:', error.message);
  process.exit(1);
});
app.on('exit', (code, signal) => {
  console.error('[uptime-kuma] Stopped:', signal || code);
  process.exit(signal ? 1 : (code || 0));
});
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => { app.kill(signal); });
}

require('./loader');
