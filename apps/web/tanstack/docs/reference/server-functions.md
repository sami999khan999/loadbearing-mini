---
title: Server functions
description: Why a *.fn.ts is half client, what that means for what it may import, and why the four shipped ones resolve state and leave every decision to a use-case.
---

# Server functions

`session.fn.ts`, `appearance.fn.ts`, `invitation.fn.ts`, `doc.fn.ts` — plus `rpc-transport.ts` and
`container.ts`, which share their constraints.

## A server function is half client

**The stub ships to the browser; only the handler body is stripped.** So `session.fn.ts` is a client-graph
edge — importing `src/server/import.ts` there put `@tanstack/react-start/server` one hop from
`__root.tsx`, and import protection denied the build. The `*.fn.ts` files take:

- `~/import.ts` — the **client** surface;
- `@tanstack/react-start` and `@tanstack/react-start/server` **directly**, because a re-exported
  `/server` entry is exactly the edge that gets denied;
- `./container.js` as a **relative import inside the handler body**, where the compiler removes it.

See [`import-surfaces.md`](./import-surfaces.md).

## They resolve state and decide nothing

Each server function is a one-line wrapper over a reader in
[`@loadbearing/web-server`](../../../../../packages/web-server/docs/reference/readers.md), so the
Next.js app answers the same way. What each reader resolves, and what it refuses to decide, is
on that page; so is why the container is one per process and SSR calls in process.

## Streams: one procedure that is not a request

`realtime.stream` is an oRPC event iterator (`async function*`, output
`eventIterator(RealtimeContract.message)`) served by `apps/realtime` as `text/event-stream` on
`/api/realtime`. The web app's `/api/rpc` does not mount `realtime`; `RpcClientFactory` adds it only to fit
`AppClient`, and SSR never opens a stream.

- **It is a POST**, whatever `.route()` says — `RPCHandler` dispatches on the procedure path
  (`/api/realtime/realtime/stream`); `curl -N` on the contract's `GET` finds nothing, and
  `StrictGetMethodPlugin` is on.
- **The channel comes from the principal only** —
  `RealtimeChannels.user(principal.organizationId, principal.userId)`, no input. Hence
  `core.realtime.subscribe`, held by every principal: each frame was authorised where produced.

- **A resume replays**, or yields `resync` when the log no longer reaches back (`26.5`): `lastEventId`
  becomes the subscriber's `after`. Frames go out via `withEventMeta({ id, retry })` — `id` returns as
  `Last-Event-ID`, `retry` feeds `ClientRetryPlugin`.

- **Keep-alive is 15 s** (oRPC's default 5), set in the realtime listener — inside proxy idle timeouts,
  a third of the traffic. The default initial comment flushes headers, so dev proxies connect at once.
- **`http.request.completed` fires at stream *start*** (`errorMiddleware` wraps the iterator's creation),
  so `durationMs` is time-to-open; per-frame lines would be the volume mistake. Cost is on
  `realtime.stream.closed`: duration and frame count, once.

> [!IMPORTANT]
> **Never re-export oRPC's `EventPublisher`** from `apps/web/tanstack/src/server/import.ts` — in-process fan-out
> works on one replica and silently misses the rest.

> [!NOTE]
> **HTTP/1.1 allows six connections per origin** and a stream holds one per tab — hence exactly **one**
> stream, in the `_authenticated` layout. HTTP/2 removes the limit.
