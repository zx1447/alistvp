'use strict';

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const dataDir = process.env.ALIST_DATA_DIR || '/app/data/alist';
const port = process.env.INDEX_INTERNAL_PORT || '18081';

fs.mkdirSync(dataDir, { recursive: true });
const cfgPath = path.join(dataDir, 'config.json');
if (!fs.existsSync(cfgPath)) {
  fs.writeFileSync(cfgPath, JSON.stringify({
    scheme: {
      address: '127.0.0.1', http_port: Number(port), https_port: -1,
      force_https: false, cert_file: '', key_file: '',
      unix_file: '', unix_file_perm: ''
    }
  }));
}

const app = spawn('/usr/local/bin/alist', ['server', '--data', dataDir], {
  env: Object.assign({}, process.env, { PORT: port }),
  stdio: 'inherit'
});

app.on('error', (error) => {
  console.error('[alist] Failed to start:', error.message);
  process.exit(1);
});
app.on('exit', (code, signal) => {
  console.error('[alist] Stopped:', signal || code);
  process.exit(signal ? 1 : (code || 0));
});
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => { app.kill(signal); });
}

require('./loader');
