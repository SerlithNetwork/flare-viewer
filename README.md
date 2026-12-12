
# flare-viewer

An unofficial re-creation of the original [Flare](https://blog.airplane.gg/flare/) viewer


<div align="center">
<img src="assets/preview.png" width="1894">
</div>

### Viewer
Features:
1. CPU and Memory timings for all threads
2. Display server configurations
3. Display system information
4. Display jvm and server statistics

### Setting up the project

First generate the protobuf interfaces by running
````shell
  mkdir app/proto 
  npm run proto
````

Then create start the development environment by running
````shell
  npm run dev
````

To develop against a local [Jet](https://github.com/SerlithNetwork/Jet) instance, point the viewer's server at it;
the browser then talks to Jet through the viewer's own origin:
````shell
  NUXT_API_INTERNAL_URL=http://localhost:9420 NUXT_BUILT_IN_PROXY=true npm run dev
````

### Compiling for production

Compile the project with SSR support by running
````shell
  npm run build
````

Then run it using
````shell
  npm .output/server/index.mjs
````

### Supported Backends
Flare viewer was designed to work on pair with [Jet](https://github.com/SerlithNetwork/Jet). \
Since the Flare protocol expects a single endpoint for both submitting data and using the web-ui, it is
highly recommended to use a reverse proxy like Nginx or Caddy to forward the requests accordingly.

#### Configuration
| Variable                      | Default         | Description                                                                                                                                      |
|-------------------------------|-----------------|--------------------------------------------------------------------------------------------------------------------------------------------------|
| `NUXT_API_INTERNAL_URL`       | _(empty)_       | URL the viewer's **server** uses to reach Jet, e.g. `http://jet:9420`. Used for server-side rendering and by the built-in proxy.      |
| `NUXT_BUILT_IN_PROXY`         | `false`         | Set to `true` to let the viewer itself forward `/v1/**` and the plugin upload paths to Jet at `NUXT_API_INTERNAL_URL`. Leave off behind a reverse proxy that routes them. |
| `NUXT_PUBLIC_API_BACKEND_URL` | _(empty)_       | URL the **browser** uses to reach Jet. Empty means same origin (`/v1/...` on the viewer's host). Only set it for the split-origin setup.       |

Authentication uses HttpOnly session cookies set by Jet, so the viewer never stores credentials itself.
Two deployment topologies are supported:

1. **Same origin** (recommended): the browser calls `/v1/...` on the viewer's host. Either a reverse proxy
   routes `/v1/*` and the plugin's upload paths to Jet (see [Caddyfile](Caddyfile) and [compose.yml](compose.yml)), or the viewer forwards them
   itself when `NUXT_BUILT_IN_PROXY=true` (with `NUXT_API_INTERNAL_URL` set): `/v1/**` for the browser, and `POST /create`, `GET /license`,
   `POST /{id}/{key}` and `POST /{id}/{key}/timeline` for the Flare plugin. In that case no reverse proxy is
   required beyond whatever terminates TLS. Leave `NUXT_PUBLIC_API_BACKEND_URL` empty.
2. **Separate origins**: the browser calls Jet directly, e.g. `NUXT_PUBLIC_API_BACKEND_URL=https://jet.example.net`.
   Jet must allow the viewer's origin (`JET_CORS_ALLOWED_ORIGINS`) and its session cookies must be usable
   cross-site. Setting `NUXT_API_INTERNAL_URL` is still recommended so server-side rendering can use an internal address.

The login and panel pages are rendered in the browser only, since in the split-origin setup the viewer's server
never sees the session cookie.

When the built-in proxy serves the live-profile streams under the Bun runtime, keep in mind that Bun closes idle
connections after 10 seconds by default; raise it with `NITRO_BUN_IDLE_TIMEOUT` (seconds, at most 255) if needed.

### Client
Flare viewer is compatible with any platform that provides [Flare](https://github.com/TECHNOVE/Flare)
1. As a standalone plugin \
   1.1. [FlarePlugin](https://github.com/TECHNOVE/FlarePlugin) \
   1.2. [FlarePlatform](https://github.com/SerlithNetwork/FlarePlatform) (recommended)
2. Provided by a server software \
   2.1. [Pufferfish](https://github.com/pufferfish-gg/Pufferfish) and forks \
   2.2. [Puffernot](https://github.com/SerlithNetwork/Puffernot)/[Pufferfork](https://github.com/Toffikk/Pufferfork) and forks (recommended)

### Logo
The flare logo is a derivative work over the [fireworks](https://github.com/microsoft/fluentui-emoji/blob/62ecdc0d7ca5c6df32148c169556bc8d3782fca4/assets/Fireworks/Flat/fireworks_flat.svg)
emoji in Microsoft's [fluent ui emoji library](https://github.com/microsoft/fluentui-emoji).

### License
flare-viewer is free and open source software, released under the AGPL license. \
Refer to [LICENSE](LICENSE) for details.
