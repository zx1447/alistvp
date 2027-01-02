'use strict';

const fs = require('fs');
const { spawn } = require('child_process');

const path = require('path');
let dataDir = process.env.LINKDING_DATA_DIR || path.join(__dirname, 'data');
try { fs.mkdirSync(dataDir, { recursive: true }); } catch (e) { dataDir = path.join(require('os').tmpdir(), 'linkding-data'); fs.mkdirSync(dataDir, { recursive: true }); }
const port = process.env.INDEX_INTERNAL_PORT || '18083';

const env = Object.assign({}, process.env, {
  LD_SERVER_HOST: '127.0.0.1',
  LD_SERVER_PORT: port,
  LD_SUPERUSER_NAME: process.env.LD_SUPERUSER_NAME || 'admin',
  LD_SUPERUSER_PASSWORD: process.env.LD_SUPERUSER_PASSWORD || process.env.LINKDING_PASSWORD || '1715',
  LD_DISABLE_BACKGROUND_TASKS: process.env.LD_DISABLE_BACKGROUND_TASKS || 'True'
});

const app = spawn('/etc/linkding/bootstrap.sh', [], {
  cwd: '/etc/linkding',
  env,
  stdio: 'inherit'
});

app.on('error', (error) => {
  console.error('[linkding] Failed to start:', error.message);
  process.exit(1);
});
app.on('exit', (code, signal) => {
  console.error('[linkding] Stopped:', signal || code);
  process.exit(signal ? 1 : (code || 0));
});
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => { app.kill(signal); });
}

require('./loader');
