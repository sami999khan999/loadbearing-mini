---
title: Environment
description: Why this app's env.ts is the TanStack app's file with another marker, why the container is reached lazily, and why the build is webpack.
---

# Environment

**`src/env.ts` is the TanStack app's file**, line for line below its server-only marker
(`import "server-only"` here). One web app runs per deployment against the same `.env`, so a key in one
schema and not the other is a deploy that boots on one framework only. `check-architecture` compares
the two files.

## Reached lazily

`next build` imports every route to read its config. `Env` parses `process.env` at module load — on
purpose, so a missing `AUTH_SECRET` fails at boot with a field path — and a build has no `.env`. So
nothing in this app imports `env.ts` at the top of a module: `server()` in `server/container.ts`
imports it on the first request and builds the container, CORS rule and endpoints once. The proxy
imports it the same way for its one flag, and never builds the container.

## Not bundled twice

`@loadbearing/web-server` and the graph beneath it are bundled into the server build once and held on
`globalThis` by `WebContainer`, so a second evaluation cannot open a second set of pools.
`@valkey/valkey-glide`, BullMQ's optional client, is aliased away: the kit never selects it.

## Webpack, not Turbopack

Every relative import in this kit names `.js` ([imports](../../../../../docs/opinions/imports.md)), and
only webpack maps that onto the `.ts` source (`resolve.extensionAlias`). `script/next.mjs` passes
`--webpack`. It also passes `--port $WEB_PORT`: Next reads `PORT`, the stack names it `WEB_PORT`.

## The dev realtime rewrite

`/api/realtime/*` is rewritten to `REALTIME_PORT` in development, as the TanStack app's Vite proxy does.
In production a reverse proxy owns the path ([deployment](../../../../../docs/infra/deployment.md)).
