---
title: "@loadbearing/web-smoke"
description: The web smoke suite, shared by both web apps — boots a built web app with the worker and the stream process against the live stack, and proves a sign-up, its mail and a stream end to end.
---

# `@loadbearing/web-smoke`

**One suite for both web apps.** One web app runs per deployment, so the same checks run once for
each: `pnpm smoke web-tanstack` and `pnpm smoke web-next`. `WEB_APP` picks which built server
`tests/support/server.ts` boots, beside the worker and the stream process; everything else — the
database, both Redis instances, S3, Mailpit — is the running stack's.

| | |
| --- | --- |
| **Package** | `@loadbearing/web-smoke` (private, never published) |
| **Runs** | `smoke:tanstack`, `smoke:next` — through `pnpm smoke <app>` |
| **Needs** | the web app, the worker and the stream process built, and the stack up |

**A tooling package, not a web app's `tests/`:** the suite speaks HTTP to a built server and names
no framework, so a copy per app would be the same file twice.
