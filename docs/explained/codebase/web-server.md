---
title: web-server
description: What both web apps share on the server: the container, every API endpoint as a plain function, the readers behind each first render, and the CORS and security-header rules.
---

# web-server

> Part of the [codebase guide](index.md). Every file below is described in plain words; the [architecture page](../architecture.md) explains how the parts work together.

Everything a web app does on the server that does not depend on its framework. Each app's server functions and endpoint files are one line over these classes, so a fix lands in both apps at once. Never reaches a browser.

| | |
|---|---|
| Folder | `packages/web-server/` |
| Files | 32 |
| Uses | [API client](api-client.md), [API server](api-server.md), [Composition (the wiring)](composition.md), [Contracts](contracts.md), [Permissions](permissions.md), [web-shell](web-shell.md) |
| Used by | [the TanStack web app](app-web-tanstack.md), [the Next.js web app](app-web-next.md) |

## Every file

| File | What it does |
|---|---|
| `src/appearance/appearance-snapshot.reader.ts` | Reads the theme, light/dark, font and language from a request's cookies and headers. |
| `src/container/web-container.ts` | `WebContainer`: the one container per process, closed after the last request on shutdown. |
| `src/cors/cors.policy.ts` | `CorsPolicy`: lets the allowed origins (such as the desktop app) call the API, and nobody else. |
| `src/doc/doc-platform.reader.ts` | Reads the platform's docs for anyone: a page, the space list, and a search with a per-address limit. |
| `src/endpoint/endpoint-set.ts` | `EndpointSet`: every endpoint that is not a page — the API, sign-in, health, doc Markdown, menus and images, `/llms.txt`, the push worker. |
| `src/invitation/invitation-preview.reader.ts` | What an invitation link shows before anyone signs in. |
| `src/rpc/rpc-client.factory.ts` | An API client for server rendering that calls the routers in-process, with the request's own headers. |
| `src/security-header/security-header.policy.ts` | `SecurityHeaderPolicy`: the headers every response carries — no framing, no type sniffing, HSTS over https. |
| `src/session/session-snapshot.reader.ts` | Who is signed in, their organizations, permissions and flags, and whether Google sign-in is on. |
| `tests/` | Specs for the CORS and security-header rules. |
| `docs/` | Why each part is shaped as it is: readers, endpoints, the container. |
