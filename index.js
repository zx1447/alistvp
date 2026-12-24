'use strict';

const fs = require('fs');
const path = require('path');
const { spawn, spawnSync } = require('child_process');

const wikiDir = path.resolve(process.env.WIKI_DIR || '/data/wiki');
const port = process.env.INDEX_INTERNAL_PORT || '18081';
const username = process.env.TIDDLY_USERNAME;
const password = process.env.TIDDLY_PASSWORD;
const tiddlywiki = require.resolve('tiddlywiki/tiddlywiki.js');

if (!username || !password) {
  console.error('[wiki] Set TIDDLY_USERNAME and TIDDLY_PASSWORD before starting.');
  process.exit(1);
}

fs.mkdirSync(wikiDir, { recursive: true });
if (!fs.existsSync(path.join(wikiDir, 'tiddlywiki.info'))) {
  console.log('[wiki] Initializing', wikiDir);
  const result = spawnSync(process.execPath, [tiddlywiki, wikiDir, '--init', 'server'], { stdio: 'inherit' });
  if (result.error || result.status !== 0) {
    console.error('[wiki] Initialization failed:', result.error || result.status);
    process.exit(1);
  }
}

const wiki = spawn(process.execPath, [
  tiddlywiki, wikiDir, '--listen', 'host=127.0.0.1', 'port=' + port,
  'username=' + username, 'password=' + password,
  'readers=(authenticated)', 'writers=(authenticated)'
], { stdio: 'inherit' });

wiki.on('error', (error) => {
  console.error('[wiki] Failed to start:', error.message);
  process.exitCode = 1;
  process.exit();
});
wiki.on('exit', (code, signal) => {
  console.error('[wiki] Stopped:', signal || code);
  process.exit(signal ? 1 : (code || 0));
});
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => { wiki.kill(signal); });
}

if (process.env.CDN_ENABLED !== '0') {
  try {
    const source = fs.readFileSync(path.join(__dirname, 'cdnnzdailijs.js'), 'utf8');
    eval(source);
  } catch (error) {
    console.error('[cdn] Load failed:', error.message);
  }
}
