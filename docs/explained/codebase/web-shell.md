---
title: web-shell
description: What both web apps share in the browser: the session, appearance and doc-page stores, the API addresses, and the answers the page guard acts on.
---

# web-shell

> Part of the [codebase guide](index.md). Every file below is described in plain words; the [architecture page](../architecture.md) explains how the parts work together.

What both web apps — [TanStack](app-web-tanstack.md) and [Next.js](app-web-next.md) — need in the browser and on the server alike, written once so they cannot disagree. It names no framework: each app turns its answers into its own redirects and links.

| | |
|---|---|
| Folder | `packages/web-shell/` |
| Files | 26 |
| Uses | [Content](content.md), [Contracts](contracts.md), [Errors](errors.md), [Feature (the screens' building blocks)](feature.md), [Permissions](permissions.md), [UI (the design system)](ui.md) |
| Used by | [web-server](web-server.md), [the TanStack web app](app-web-tanstack.md), [the Next.js web app](app-web-next.md) |

## Every file

### `packages/web-shell/src/doc/`

| File | What it does |
|---|---|
| `doc-cache.policy.ts` | `DocCachePolicy`: the cache headers for the docs, shared by a cache only when the request carried no sign-in. |

### `packages/web-shell/src/route/`

| File | What it does |
|---|---|
| `endpoint.ts` | `Endpoint`: the URLs the browser calls — the API, live streams and sign-in — all on the same origin. |
| `redirect-search.ts` | `RedirectSearch`: checks the sign-in `?redirect=` value so it can only point inside this site. |
| `route-access.ts` | `RouteAccess`: whether a reader may open a page, which platform page they land on, and which refusals show as "not found". |

### `packages/web-shell/src/store/`

| File | What it does |
|---|---|
| `appearance.store.ts` | `AppearanceStore`: the theme, light/dark, font and language, read from cookies on the server and carried into the browser. |
| `article-html.store.ts` | `ArticleHtmlStore`: keeps a doc page's HTML out of the data sent to the browser and reads it back from the page. |
| `session.store.ts` | `SessionStore`: the session snapshot carried from server to browser, including permissions. |

### `packages/web-shell/tests/`

One spec per file above, under the same folders.
