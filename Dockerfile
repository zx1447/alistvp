FROM ghcr.io/zx1447/alistvp:latest
WORKDIR /app
ENV PORT=5244
EXPOSE 5244
CMD ["sh","/app/.start.sh"]





