---
title: "@loadbearing/web-server"
description: The server half of what both web apps share — the container, the non-page endpoints, the readers behind every first render, and the CORS and security-header rules.
---

# `@loadbearing/web-server`

**Everything a web app does on the server that does not depend on which framework renders it.**
Both web apps, `apps/web/tanstack` and the Next.js one, wrap these classes in a line each, so a fix to CORS, a
reader or an endpoint lands in both apps from one edit.

| | |
| --- | --- |
| **Package** | `@loadbearing/web-server` (private, never published) |
| **Entrypoint** | `src/index.ts` |
| **Depends on** | `api-server`, `composition`, `contracts`, `permissions`, `web-shell`, `@orpc/server` |
| **Used by** | each web app's `src/server/import.ts`, and nothing else |
| **Environment** | Node only. Server-only in Biome's import ban |

```
packages/web-server/src/
├── index.ts
├── import.ts
├── appearance/   appearance-snapshot.reader.ts   theme, mode, font, locale from the request
├── container/    web-container.ts                one `Container` per process, disposed on SIGTERM
├── cors/         cors.policy.ts                  echo an allowed origin, never reflect one
├── doc/          doc-platform.reader.ts          the platform's docs, placed at its node
├── endpoint/     endpoint-set.ts                 `/api/*`, `/llms.txt`, `/push-worker`, as Fetch
├── invitation/   invitation-preview.reader.ts    an invitation link, before any account exists
├── rpc/          rpc-client.factory.ts           the in-process client SSR calls through
├── security-header/ security-header.policy.ts    the headers every response leaves with
└── session/      session-snapshot.reader.ts      who is asking, and what they may do
```

**What stays in each app:** the environment (`src/env.ts`, the only reader of `process.env`), the
framework's binding (a server function, a route file, a middleware), and its production entry
(`cluster.mjs`). The client-safe half is [`@loadbearing/web-shell`](../../web-shell/docs/index.md).

- [Readers](reference/readers.md) — what each first-render reader resolves, and why none decides.
- [Endpoints](reference/endpoints.md) — why the non-page routes are Fetch functions here.
- [Web container](reference/web-container.md) — one per process, and when it is disposed.
