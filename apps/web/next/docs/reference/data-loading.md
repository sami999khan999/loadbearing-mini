---
title: Data loading
description: How a Next page's server half does what a TanStack loader does — the guard, the copy, the prefetch, the hydration — and why the guard runs in every page.
---

# Data loading

**A TanStack route has `beforeLoad`, a loader and a component. A Next page has a server component
and a client one.** The server half does the first two; the client half is the third.

```tsx
// app/(app)/(authenticated)/settings/roles/page.tsx — a server component
export default async function Page() {
  const scope = await Guard.permission("rbac.role.read");       // beforeLoad
  const state = await Guard.load(scope, MESSAGES, [             // loader
    () => scope.queryClient.ensureQueryData(RoleQueries.list(scope.api, …)),
  ]);
  return <PageScope state={state}><RolesScreen /></PageScope>;  // component
}
```

## The request scope

`requestScope()` is built once per request — React's `cache` — and holds what the TanStack router
context holds: the session and appearance snapshots, an in-process `ApiClient`, a `QueryClient` and a
`MessageStore`. **Never at module scope**: a shared `QueryClient` serves one reader's rows to the next,
which under this permission model is a cross-tenant leak.

## The guard runs in every page

A Next layout renders once and is **kept** across client navigations below it. A session check in
`(authenticated)/layout.tsx` alone would let a navigation from one page to the next skip it, so every
page calls `Guard.session()` or `Guard.permission(key)` itself. Both redirect: to `/sign-in?redirect=`
with the path `proxy.ts` recorded, or to `/forbidden`. The decision is
[`RouteAccess`](../../../../../packages/web-shell/docs/reference/route-access.md), the same one the
TanStack guard asks.

## Copy and queries

`Guard.load(scope, namespaces, prefetch)` ensures the page's namespaces and runs its prefetches in
parallel. A refusal the server hides — `NOT_FOUND`, `FORBIDDEN` — becomes `notFound()`. It returns a
`PageState` of two serialisable halves, which `<PageScope>` turns back into a `MessageProvider` (shadowing
the shell's, so `t()` sees both) and a `HydrationBoundary`.

**TanStack Query stays.** Every `feature` component reads through `useAppQuery`, so the server prefetches
into the cache those hooks read. A query factory is callable on the server because `query` marks
`"use client"` per file, never on its barrel.

## After the session changes

`useSessionRefresh()` clears the cache, replaces the URL and calls `router.refresh()` — the root layout
read the session, and a navigation alone keeps the layout it shares. Sign-in does not clear, as in the
TanStack app.
