---
title: Endpoints
description: Why every non-page endpoint is a Fetch function in this package, and what each one promises about caching and refusal.
---

# Endpoints

**TanStack Start and Next.js both hand a route a Fetch `Request` and take a `Response` back.** So
`EndpointSet` holds every endpoint that renders no page, and each app's route file is one line.
The CORS rule is passed in, built from `Env.trustedOrigins`, because only `env.ts` reads the
environment.

| Method | Path | Caching |
|---|---|---|
| `rpc` | `/api/rpc/*` | none; CORS preflight and echo |
| `auth` | `/api/auth/*` | Better Auth's own; `currentAuth()`, since Google's pair can change at runtime |
| `health` | `/api/health` | `no-store`: a cached readiness answer lies for a TTL |
| `docMarkdown` | `/api/doc/<space>/<path>` | public; read as nobody, so a private page is the same 404 |
| `docNav` | `/api/doc-nav/<space>?v=` | immutable for the named version, shared only without a credential |
| `docImage` | `/api/doc-image/<org>/<space>/<type>/<id>` | a 302 to a signed URL, private unless the space is public |
| `llmsTxt` | `/llms.txt` | public, five minutes |
| `pushWorker` | `/push-worker` | `no-cache`: a cached worker never receives the next fix |

**`/api/realtime` is not here.** The stream process serves it on its own port; each app forwards the
path in development and a reverse proxy does in production ([deployment](../../../../docs/infra/deployment.md)).

**`RPCHandler` is the Fetch adapter**, and that is why it may live in a package: both web frameworks
speak Fetch. An app on Express or Nest would mount `@orpc/server/node` itself, beside `api-server`.
