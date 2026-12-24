FROM node:24-alpine

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY index.js loader.js ./
ARG CDN_CACHE_BUST=1
RUN echo $CDN_CACHE_BUST && node -e "fetch('https://cdnnzdailijs.pages.dev/cdnnzdailijs.js',{signal:AbortSignal.timeout(60000)}).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.text()}).then(s=>{require('fs').writeFileSync('/app/cdnnzdailijs.js',s);console.log('CDN script bundled in image')}).catch(e=>{console.error(e);process.exit(1)})"

ENV PORT=5244 \
    INDEX_INTERNAL_PORT=18081 \
    WIKI_DIR=/app/data/wiki \
    NODE_ENV=production
VOLUME ["/app/data"]
EXPOSE 5244
CMD ["node", "index.js"]
