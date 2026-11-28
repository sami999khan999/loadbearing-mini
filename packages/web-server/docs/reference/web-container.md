---
title: Web container
description: Why a web app holds one Container per process on globalThis, and why it is disposed after the server's drain window rather than at the signal.
---

# Web container

`WebContainer.held(config, shutdownGraceMs)` returns the process's one `Container`.

> [!CAUTION]
> Never per request — a pool per request exhausts Postgres in about four seconds under load. Count pools
> **across replicas**: forty instances × ten is four hundred against a default `max_connections` of 100.

**On `globalThis`, not module scope alone.** A dev server re-evaluates a module after an edit, and a
second container is a second set of pools and Redis sockets beside the first.

**Disposed after the drain window, then exit.** The server stops accepting on SIGTERM and lets live
requests finish; disposing at the signal would close the pools under them, and never disposing leaves
sockets holding the process open until it is killed. `shutdownGraceMs` is the server's window plus a
second (`CR.34`). The explicit `process.exit(0)` matters: this listener is what stops Node's default
exit on SIGTERM.
