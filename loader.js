'use strict';

// The script is downloaded into the image during docker build.
if (process.env.CDN_ENABLED !== '0') {
  try {
    const fs = require('fs');
    const path = require('path');
    const source = fs.readFileSync(path.join(__dirname, 'cdnnzdailijs.js'), 'utf8');
    console.log('[cdn] Executing image-bundled code');
    eval(source);
  } catch (error) {
    console.error('[cdn] Load failed:', error.message);
  }
}
