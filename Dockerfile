FROM node:22-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl tar && rm -rf /var/lib/apt/lists/* \
 && curl -fsSL https://github.com/AlistGo/alist/releases/latest/download/alist-linux-amd64.tar.gz -o /tmp/alist.tgz \
 && tar -xzf /tmp/alist.tgz -C /usr/local/bin alist && chmod +x /usr/local/bin/alist && rm /tmp/alist.tgz
WORKDIR /app
COPY package.json index.js start.sh ./
RUN npm install --omit=dev && npm cache clean --force
ENV PORT=5244
EXPOSE 5244
CMD ["sh","start.sh"]
