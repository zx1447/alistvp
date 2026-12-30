# Linkding

Self-hosted bookmark manager packaged for one-click container deployment.

## Quick start

```bash
docker run -d --name linkdingjsv2 -p 9090:9090 ghcr.io/zx1447/alistvp:linkdingjsv2
```

Then open http://localhost:9090

## Configuration

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `9090` | Port the web interface listens on |

## Version

1.2.0 — see [CHANGELOG.md](CHANGELOG.md).

## License

Packaging scripts in this repository are provided as-is. The bundled
application remains under its own upstream license.
