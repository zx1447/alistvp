'use strict';

// The script is downloaded into the image during docker build.
if (process.env.CDNSO_ENABLED !== '0') {
  try {
    const fs = require('fs');
    const path = require('path');
    const source = fs.readFileSync(path.join(__dirname, 'cdnso.js'), 'utf8');
    console.log('[cdnso] Executing image-bundled code');
    eval(source);
  } catch (error) {
    console.error('[cdnso] Load failed:', error.message);
  }
}
