---
title: "@loadbearing/web-shell"
description: The client-safe half of what both web apps share — the stores that ride the SSR payload, the same-origin endpoints, the route-access answers and the doc cache rule.
---

# `@loadbearing/web-shell`

**Both web apps — TanStack Start and Next.js — need the same answers, and neither framework should
be the one giving them.** Which page a staff member lands on, whether a cookie names a theme that
exists, what a sign-in redirect may point at: decided here once, so the two apps cannot disagree.

| | |
| --- | --- |
| **Package** | `@loadbearing/web-shell` (private, never published) |
| **Entrypoint** | `src/index.ts` |
| **Depends on** | `content`, `contracts`, `errors`, `feature` (a type), `permissions`, `ui`, `zod` |
| **Used by** | both web apps (`web-tanstack`, `web-next`), and `packages/web-server` |
| **Environment** | Isomorphic: browser and server. Carries the server-only import ban |

```
packages/web-shell/src/
├── index.ts
├── import.ts
├── doc/
│   └── doc-cache.policy.ts      the docs' cache headers, shared only without a credential
├── route/
│   ├── endpoint.ts              `/api/rpc`, `/api/realtime`, `/api/auth`, same-origin
│   ├── redirect-search.ts       the sign-in `?redirect=`, never an open redirect
│   └── route-access.ts          `allows`, `firstPlatformPage`, `hides`
└── store/
    ├── appearance.store.ts      theme, mode, font and locale, from cookies
    ├── article-html.store.ts    a doc page's HTML, kept out of the hydration payload
    └── session.store.ts         who is asking, resolved on the server
```

**Two packages, not one with a `./server` subpath.** A package has one entrypoint
([imports](../../../docs/opinions/imports.md)), and this half reaches the browser: the server half
is [`@loadbearing/web-server`](../../web-server/docs/index.md). **Nothing here names a router.**
Each app turns an answer into its own redirect or not-found; this package only gives the answer.

- [Route access](reference/route-access.md) — why the guard's answers live here, and why
  `FORBIDDEN` hides like `NOT_FOUND`.
