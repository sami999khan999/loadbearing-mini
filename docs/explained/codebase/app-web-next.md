---
title: The Next.js web app
description: The same website and API server as the TanStack app, on Next.js: every page, the API, sign-in and the public docs.
---

# The Next.js web app

> Part of the [codebase guide](index.md). Every file below is described in plain words; the [architecture page](../architecture.md) explains how the parts work together.

The same website as [the TanStack app](app-web-tanstack.md), built with Next.js (the App Router). Both render the same components from [Feature](feature.md) over the same data from [Query](query.md), and both serve the same API through [web-server](web-server.md). One of them runs per deployment.

`src/app/` holds the pages: a folder per URL, with `page.tsx` for a page, `layout.tsx` for what pages under it share, and `route.ts` for an endpoint (folders in brackets group files without adding to the URL). A page is two files: `page.tsx` runs on the server — it checks the session and permission and loads the data — and a `*.screen.tsx` beside it is the part that runs in the browser. `src/server/` is the only place allowed to touch server code. In production it runs one process per CPU core (`cluster.mjs`).

| | |
|---|---|
| Folder | `apps/web/next/` |
| Files | 128 |
| Uses | [API client](api-client.md), [Content](content.md), [Contracts](contracts.md), [Feature (the screens' building blocks)](feature.md), [Permissions](permissions.md), [Query (data fetching and caching)](query.md), [UI (the design system)](ui.md), [web-shell](web-shell.md), [web-server](web-server.md) |
| Used by | nothing; it is a top-level program |

## Every file

### `apps/web/next/`

| File | What it does |
|---|---|
| `AGENTS.md` | Next's own note to coding agents, written by `next dev`: read the installed version's docs before writing code. |
| `cluster.mjs` | Starts one web server process per CPU core over the standalone build and replaces any that crash. The same script as the TanStack app's, pointed at Next's server. |
| `next.config.ts` | The Next settings: a standalone build, webpack (so the kit's `.js` imports find their `.ts` files), the icon sprite as a URL, and `/api/realtime` sent to the realtime app in development. |
| `package.json` | Package manifest. |
| `postcss.config.mjs` | Runs Tailwind through PostCSS, the way Next builds stylesheets. |
| `tsconfig.json` | TypeScript settings, with Next's plugin. |
| `vitest.config.ts` | Test runner settings, with a complete fake environment so `Env` can load. |
| `web.d.ts` | Tells TypeScript that importing a stylesheet is allowed. |

### `apps/web/next/script/`

| File | What it does |
|---|---|
| `next.mjs` | Runs `next dev` or `next build` with webpack and the port `.env` names. |
| `standalone.mjs` | Copies the built static files into the standalone server, which Next leaves out. |

### `apps/web/next/src/`

| File | What it does |
|---|---|
| `env.ts` | `Env`: reads and validates every environment variable, once. The same file as the TanStack app's, below its first line, and a check keeps them the same. |
| `import.ts` | Every outside import the browser-safe part of the app uses, written once. Never names server-only packages, nor React's hooks. |
| `proxy.ts` | Runs before every request: adds the security headers, and records the path so a page can send a signed-out visitor back after sign-in. |

### `apps/web/next/src/app/`

| File | What it does |
|---|---|
| `layout.tsx` | The root of every page: the HTML shell, the stylesheet, the theme set before first paint, and the session, appearance and text loaded once. |
| `error.tsx` | What a page shows when it fails. |
| `not-found.tsx` | What a page shows when it does not exist. |

The pages under `(shell)/`, `(app)/(authenticated)/`, `(app)/doc/` and `(dev)/` are the same pages as the TanStack app's `src/route/`, one folder each: a `page.tsx` that checks access and loads data, and a `*.screen.tsx` that renders it. `(app)/(authenticated)/layout.tsx` and its `app-shell.screen.tsx` are the sidebar and header; `platform/layout.tsx` adds the platform menu; `(app)/doc/layout.tsx` is the docs reader's own full-height screen.

### `apps/web/next/src/app/api/` and the root endpoints

| File | What it does |
|---|---|
| `api/rpc/[[...rest]]/route.ts` | The API, every method. |
| `api/auth/[...all]/route.ts` | Sign-in, sign-up and everything else Better Auth answers. |
| `api/health/route.ts` | The readiness check. |
| `api/doc/[...path]/route.ts` | A public doc page's Markdown. |
| `api/doc-nav/[...path]/route.ts` | A doc space's full menu, cached by version. |
| `api/doc-image/[...path]/route.ts` | A doc image, as a redirect to a signed link. |
| `llms.txt/route.ts` | A list of every public doc page, for AI agents. |
| `push-worker/route.ts` | The browser's push-notification worker. |

Each is one line over `EndpointSet` in [web-server](web-server.md).

### `apps/web/next/src/client/`

| File | What it does |
|---|---|
| `auth.ts` | Hooks that build the sign-in, organization and account clients once per component. |
| `boundary.tsx` | `ErrorBoundary`, `NotFound` and `Pending`: what a page shows when it fails, is not found, or is loading. |
| `doc-link.tsx` | `DocLink`: turns the plain links the docs components produce into in-app navigation. |
| `doc-reader.tsx` | `DocReader`: the shared wrapper for both docs readers, applying the space's theme to the reader only. |
| `import.ts` | React's hooks, which only browser-side files may import. |
| `leave-guard.ts` | `useLeaveGuard`: asks before leaving the doc editor with unsaved changes. |
| `locale-switcher.tsx` | The language picker: saves the choice in a cookie and renders the page again. |
| `nav-link.tsx` | `NavLink`: a link that marks itself as the current page. |
| `page-scope.tsx` | `PageScope`: hands a page's text and loaded data from the server half to the browser half. |
| `providers.tsx` | `Providers`: the query cache, API client, text, session and appearance every page uses. |
| `session-refresh.ts` | What every page does after the session changes: clear the cache and render again. |
| `shell.context.ts` | The session and appearance the root layout read, for the screens that need them. |

### `apps/web/next/src/server/`

| File | What it does |
|---|---|
| `container.ts` | `server()`: the process's one container, the CORS rule and the endpoints, built on the first request so a build needs no `.env`. |
| `doc.fn.ts` | Server functions for the public docs: read a page and search, called from the browser. |
| `guard.ts` | `Guard`: each page's checks (signed in, has a permission) and its loading of text and data. |
| `import.ts` | The only place in the app allowed to import server-only packages. |
| `request-scope.ts` | `requestScope()`: the session, appearance, API client, query cache and text for one request, built once however many layouts ask. |

### `apps/web/next/src/style/`

| File | What it does |
|---|---|
| `app.css` | The stylesheet entry: pulls in the UI package's styles and tells Tailwind which files to scan. |

### `apps/web/next/tests/`

| File | What it does |
|---|---|
| `route/routes.spec.ts` | Tests that every page maps to a path declared in the shared route table. |
| `server/guard.spec.ts` | Tests that a sign-in redirect can never point to another site. |

### `apps/web/next/docs/`

| File | What it does |
|---|---|
| `index.md` | The Next.js application, and how a page is split between server and browser. |
| `meta.json` | Sidebar order. |
| `reference/import-surfaces.md` | The three import surfaces and what each may name. |
| `reference/data-loading.md` | How a page's server half does what a TanStack loader does. |
| `reference/env.md` | Why the environment and container are reached lazily, and why the build is webpack. |
| `reference/security-headers.md` | Where the security headers are set. |
| `reference/meta.json` | Sidebar order. |
