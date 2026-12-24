# TiddlyWiki + cdnso

Docker deployment of TiddlyWiki behind the existing cdnso single-port multiplexer. The CDN script is downloaded at image build time into `/app/cdnso.js`; `loader.js` loads that local file at container startup, separate from the TiddlyWiki startup code in `index.js`. Rebuild the image to pick up a new CDN version.

## Start

```sh
docker build -t tiddlywiki-cdnso .
docker run -d --name wiki -p 5244:5244 \
  -e TIDDLY_USERNAME='your-username' \
  -e TIDDLY_PASSWORD='choose-a-strong-password' \
  -v wiki-data:/data \
  tiddlywiki-cdnso
```

Open `http://SERVER_IP:5244/` and sign in. TiddlyWiki is only listening on the container's loopback port 18081; the CDN script is responsible for the public entry port. `PORT`, `SERVER_PORT`, or `ALLOCATED_PORT` can override the mux port (the CDN determines their precedence). If you change `INDEX_INTERNAL_PORT`, both TiddlyWiki and cdnso use that value.

**Security:** The image build downloads mutable third-party code without a pinned checksum, and container startup executes it with the container's permissions. The cdnso script may download and load native `.so` files and provide additional network services. Review and trust it before deployment. Basic authentication over plain HTTP does not encrypt credentials: use HTTPS via a trusted reverse proxy or tunnel before exposing it publicly. Avoid hard-coding credentials in the image. The example uses Docker environment variables, which can be viewed by Docker administrators.

**Data:** `/data` is a volume; retain the volume when replacing the container. Back it up. Existing `/tmp/alist-data` is not migrated. The TiddlyWiki password is mandatory. The CDN loader reports errors; if it fails, the public mux may not start even though TiddlyWiki runs internally. The CDN script may still download native components at runtime.

For local-only diagnostics, `CDNSO_ENABLED=0` disables remote code loading. With that setting, TiddlyWiki only binds to the container's loopback interface and is not reachable through the published port.
