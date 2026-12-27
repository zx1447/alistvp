FROM excalidraw/excalidraw:latest AS app

FROM node:22-alpine
WORKDIR /app
COPY --from=app /usr/share/nginx/html /app/public
COPY index.js package.json /app/
COPY src /app/src
RUN chmod -R a+rwX /app/public /app/src

ENV PORT=3000 \
    INDEX_INTERNAL_PORT=18085 \
    NODE_ENV=production
EXPOSE 3000
CMD ["node", "/app/index.js"]
