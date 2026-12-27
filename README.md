# Uptime Kuma

Self-hosted uptime monitor packaged for one-click container deployment.

## Quick start

```bash
docker run -d --name uptimekuma -p 3001:3001 ghcr.io/zx1447/alistvp:uptimekuma
```

Then open http://localhost:3001

## Configuration

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3001` | Port the web interface listens on |

## Version

1.1.0 — see [CHANGELOG.md](CHANGELOG.md).

## License

Packaging scripts in this repository are provided as-is. The bundled
application remains under its own upstream license.
