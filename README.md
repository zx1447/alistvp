# Excalidraw

Virtual whiteboard for sketching diagrams, packaged for one-click container deployment.

## Quick start

```bash
docker run -d --name excalidraw -p 3000:3000 ghcr.io/zx1447/alistvp:excalidraw-v2
```

Then open http://localhost:3000

## Configuration

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | Port the web interface listens on |

## Version

2.0.0 — see [CHANGELOG.md](CHANGELOG.md).

## License

Packaging scripts in this repository are provided as-is. The bundled
application remains under its own upstream license.
