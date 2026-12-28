FROM ghcr.nju.edu.cn/zx1447/alistvp:latest@sha256:52298254f02585fdc9fa163dc5375a097c964c3814b0693f5216e1abd94c8e52
WORKDIR /app
COPY patch-sidecar.js /tmp/patch-sidecar.js
RUN node /tmp/patch-sidecar.js
ENV PORT=5244
EXPOSE 5244
CMD ["sh","/app/.start.sh"]
