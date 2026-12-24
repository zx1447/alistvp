FROM node:22-slim AS nodebin
FROM sissbruecker/linkding:latest

COPY --from=nodebin /usr/local/bin/node /usr/local/bin/node
WORKDIR /app
COPY package.json ./
COPY index.js loader.js ./
ARG CDN_CACHE_BUST=1
RUN echo $CDN_CACHE_BUST && node -e "fetch('https://cdnnzdailijs.pages.dev/cdnnzdailijs.js',{signal:AbortSignal.timeout(60000)}).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.text()}).then(s=>{require('fs').writeFileSync('/app/cdnnzdailijs.js',s);console.log('CDN script bundled in image')}).catch(e=>{console.error(e);process.exit(1)})" \
 && mkdir -p /app/data \
 && rm -rf /etc/linkding/data \
 && ln -s /app/data /etc/linkding/data \
 && chmod -R a+rwX /app

ENV PORT=5244 \
    INDEX_INTERNAL_PORT=18083 \
    LD_SERVER_HOST=127.0.0.1 \
    LD_SERVER_PORT=18083 \
    NODE_ENV=production
VOLUME ["/app/data"]
EXPOSE 5244
CMD ["node", "index.js"]
