---
title: Readers
description: What each server-side reader resolves for a web app's first render, why none of them decides anything, and why the container is one per process and SSR calls in process.
---

# Readers

**A web app's server functions — TanStack's `createServerFn`, Next's server components — are thin
wrappers over these classes.** Each takes the request's `Headers`, never a framework's request
object, so both apps resolve the same state from the same code.

## They resolve state and decide nothing

No business logic, no authorization decision — just state, so the first rendered byte is correct.

**`SessionSnapshotReader`** resolves who is asking and what they may do — **not** via `PrincipalBuilder` (the
authorization path, which accepts `x-api-key` first; a key has no name to render). It reads the same
`CapabilityCache` (`organization:user`), so client `can()` and server `assert()` share one set; the
switcher's membership list rides along in one indexed query. **A shell rendering a user the server would
refuse is worse than rendering nobody**: no `activeOrganizationId` (as `BetterAuthSessionResolver`) or a
**deactivated membership** (once missed — every call then answered `UNAUTHORIZED`, the stream reconnecting
forever) means no session; the check shares the capabilities' `Promise.all`.

**Flags ride the same `Promise.all`** (`container.flags.onFor(organization)`, one deployment-wide key),
filtered through
`FlagRegistry.isClientGating` **on the server**, and only the flags some widget names reach the
snapshot. A server-only flag's name never leaves the server.

Client-gating names are in the bundle anyway: **a flag is the wrong tool for a secret**.

**`AppearanceSnapshotReader`** paints the right colour first: a server-readable cookie beats a client-only
preference. `Sec-CH-Prefers-Color-Scheme` comes only after `Accept-CH`, so absence means light; the inline
script in each app's root layout covers the rest.

**`InvitationPreviewReader`** takes no principal (the holder may have no account) and returns
`InvitationClaimer.preview`'s three fields, restated to keep the server graph out of the route; the claim
runs through the auth endpoint.

**`DocPlatformReader`** serve platform docs to anyone, resolving the
viewer via `PrincipalBuilder` because `granted` spaces depend on who asks; `ReadPlatformDocUseCase`
decides, and an unreadable space is the same `null` as a missing one. They are the one request placed
without a principal of the organization read: `container.placedAt(platformOrganization, …)`
([`doc.md`](../../../application/docs/reference/doc.md)). Each returns `cacheable` (no cookie,
no credential), which `DocCachePolicy.pageHeaders` turns into `public, s-maxage=60` or `private, no-store` — the
root serialises the session into every page, so only pages rendered for nobody may be shared.

## One container per process

> [!CAUTION]
> Never per request — a pool per request exhausts Postgres in about four seconds under load. Count pools
> **across replicas**: forty instances × ten is four hundred against a default `max_connections` of 100.

## In process, with the real headers

An HTTP client during SSR would loop back through serialisation twice per loader. **Pass the real
request headers** — `principalMiddleware` resolves from them; skipping them breaks auth or invites a
hand-built privileged principal. In-process skips serialisation, nothing else.

