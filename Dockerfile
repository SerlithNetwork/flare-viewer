# syntax=docker/dockerfile:1

# ---- Build ----
FROM oven/bun:1-debian AS build

RUN apt-get update \
    && apt-get install -y --no-install-recommends protobuf-compiler \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Manifest and lockfile only, so the dependency layer is reused until they change
COPY package.json bun.lock ./
RUN --mount=type=cache,target=/root/.bun/install/cache \
    bun install --frozen-lockfile --production --ignore-scripts

COPY . ./
RUN mkdir -p app/proto \
    && bun run proto \
    && bun run build

# ---- Runtime ----
# Only the self-contained Nitro output is shipped: no sources, no node_modules
FROM oven/bun:1-slim

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000

WORKDIR /app
# Owned by the runtime user: the docs content database is written next to the server on first start
COPY --from=build --chown=bun:bun /app/.output ./.output
USER bun

HEALTHCHECK --interval=1m --timeout=5s \
    CMD bun -e "fetch('http://localhost:' + (process.env.PORT || 3000) + '/').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

EXPOSE 3000/tcp
CMD ["bun", ".output/server/index.mjs"]
