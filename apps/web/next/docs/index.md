---
title: "@loadbearing/web-next"
description: The Next.js application. The same product as the TanStack app, on the App Router — thin, deletable and framework-shaped, with every decision about the seam between a browser and the server graph.
---

# `@loadbearing/web-next`

**The same product as [`@loadbearing/web-tanstack`](../../tanstack/docs/index.md), on Next.js.**
Both apps render the same `packages/feature` components over the same `packages/query` queries, and
both mount the same server through [`@loadbearing/web-server`](../../../../packages/web-server/docs/index.md).
One of them runs per deployment, against the same `.env`.

| | |
| --- | --- |
| **Package** | `@loadbearing/web-next` (private, never published) |
| **Entrypoint** | none — `next build` produces `.next/standalone`, which `cluster.mjs` forks |
| **Depends on** | `@loadbearing/{api-client,content,contracts,feature,permissions,query,ui,web-shell}` client-side; `@loadbearing/web-server` server-side only |
| **Environment** | both halves, separated by the server-only boundary |

```
apps/web/next/
├── next.config.ts                    standalone output, webpack, the dev `/api/realtime` rewrite
├── cluster.mjs                       one process per core over `.next/standalone`
├── script/{next,standalone}.mjs      `next dev|build` on `WEB_PORT`; copy the static assets
└── src/
    ├── env.ts                        → Env (server-only; the same file as the TanStack app's)
    ├── import.ts                     ← the client-safe outside surface
    ├── proxy.ts                      → the security headers, and the path a guard reads
    ├── app/                          ← the App Router tree: `page.tsx`, `layout.tsx`, `route.ts`
    ├── client/                       ← "use client": providers, page scope, links, session refresh
    │   └── import.ts                 ← React's client API, the third surface
    ├── server/
    │   ├── import.ts                 ← the server-only outside surface
    │   ├── container.ts              → server(): the container, CORS and endpoints, on first use
    │   ├── request-scope.ts          → requestScope(): session, appearance, API, cache, copy
    │   └── guard.ts                  → Guard: session, permission, and each page's load
    └── style/app.css                 the Tailwind entry, the same as the TanStack app's
```

**A page is two files.** `page.tsx` is a server component: it calls the guard, prefetches what the
TanStack loader prefetched, and renders `<PageScope>` around a `*.screen.tsx`, the client half that
composes `feature` components. See [data loading](reference/data-loading.md).

- [The import surfaces](reference/import-surfaces.md) — three files, and what each may name.
- [Data loading](reference/data-loading.md) — how a page's server half stands in for a loader.
- [Environment](reference/env.md) — why `Env` and the container are reached lazily here.
- [Security headers](reference/security-headers.md) — set in `proxy.ts` on every response.
