# TiddlyWiki

Single-file personal wiki packaged for one-click container deployment.

## Quick start

```bash
docker run -d --name tiddlywiki -p 5244:5244 ghcr.io/zx1447/alistvp:tiddlywiki
```

Then open http://localhost:5244

## Configuration

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `5244` | Port the web interface listens on |

## Version

1.1.0 — see [CHANGELOG.md](CHANGELOG.md).

## License

Packaging scripts in this repository are provided as-is. The bundled
application remains under its own upstream license.
