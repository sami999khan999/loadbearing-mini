---
title: Route access
description: Why the route guard's answers live in a framework-free package, and why a refused loader renders as not-found.
---

# Route access

**The route guard is the third of four enforcement surfaces, and still not the real gate** — the
procedure's `Authorizer.assert()` is ([enforcement surfaces](../../../../apps/web/tanstack/docs/reference/enforcement-surfaces.md)).
A guard exists so a reader is sent somewhere useful rather than shown a page of refusals.

## One answer, two routers

TanStack throws `redirect()` from `beforeLoad`; Next calls `redirect()` from a server component.
The *decision* behind both is the same three questions, so it is written once:

| Method | Answers |
|---|---|
| `allows(dto, key, goalId?)` | `CapabilitySet.from(dto).can(...)` — the same `can()` the server runs |
| `firstPlatformPage(dto)` | the first `PLATFORM_ROUTE_PERMISSION` page the reader may open, or `/forbidden` |
| `hides(error)` | true for `NOT_FOUND` and `FORBIDDEN` |

The DTO is rebuilt into a `CapabilitySet` rather than shape-checked: a second implementation of
`can()` is a second answer, and the two drift.

## `FORBIDDEN` hides like `NOT_FOUND`

A loader that the server refuses renders the not-found page, not a 403 (`AI.4`). A page that says
"forbidden" confirms it exists, which is exactly what a private doc space must not do.
