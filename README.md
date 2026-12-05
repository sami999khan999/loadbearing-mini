<div align="center">

# loadbearing lite

**The loadbearing kit with its scale stores removed, and every seam kept.**

The same packages, scope and rules as the big kit: web, worker and realtime apps on Postgres with pgvector, one Redis and S3. Each removed store comes back by its page in docs/scale/ when a project outgrows this one.

![TanStack Start](https://img.shields.io/badge/TanStack_Start-or_Next.js-1a1b26?style=for-the-badge&logo=reactquery&logoColor=f7768e&labelColor=292e42) ![oRPC](https://img.shields.io/badge/oRPC-typed_API-1a1b26?style=for-the-badge&labelColor=292e42) ![PostgreSQL](https://img.shields.io/badge/Postgres-pgvector-1a1b26?style=for-the-badge&logo=postgresql&logoColor=7dcfff&labelColor=292e42) ![Redis](https://img.shields.io/badge/Redis-one_instance-1a1b26?style=for-the-badge&logo=redis&logoColor=f7768e&labelColor=292e42) ![Node](https://img.shields.io/badge/Node-24%2B-1a1b26?style=for-the-badge&logo=nodedotjs&logoColor=9ece6a&labelColor=292e42)

<sub>The **lite kit** &nbsp;·&nbsp; [loadbearing](https://github.com/sami999khan999/loadbearing-large): every store running &nbsp;·&nbsp; **loadbearing lite** (this repo)</sub>

[**Features**](#features) &nbsp;·&nbsp; [**Getting started**](#getting-started) &nbsp;·&nbsp; [**How it works**](#how-it-works) &nbsp;·&nbsp; [**Development**](#development)

</div>

<p align="center"><img src="docs/readme/divider.svg" width="100%" height="48" alt=""></p>

<h3 align="center">Features</h3>
<p align="center">The first month of a serious project, done before day one.</p>

<table>
  <tr>
    <td width="33%" align="center" valign="top"><b>Layered packages</b><br><sub>The <code>@loadbearing/*</code> packages, dependencies one way; the domain names no framework.</sub></td>
    <td width="33%" align="center" valign="top"><b>Two web apps, one stack</b><br><sub>TanStack Start and Next.js with the same pages, endpoints and env; a check fails if they drift.</sub></td>
    <td width="33%" align="center" valign="top"><b>Built to shard</b><br><sub>Every tenant table partitioned by organisation, every repository declaring its placement.</sub></td>
  </tr>
  <tr>
    <td align="center" valign="top"><b>Auth and RBAC</b><br><sub>Better Auth, organisations with four system roles, per-plan entitlements and feature flags.</sub></td>
    <td align="center" valign="top"><b>One send path</b><br><sub>Every mail a BullMQ job the worker sends, with retries, backoff and a rate limiter.</sub></td>
    <td align="center" valign="top"><b>Checked architecture</b><br><sub>Assertions for what typecheck, lint and tests miss; six themes checked against WCAG AA.</sub></td>
  </tr>
</table>

<p align="center"><img src="docs/readme/divider.svg" width="100%" height="48" alt=""></p>

<h3 align="center">Getting started</h3>
<p align="center">The whole local stack in Docker, on host ports <code>2xxxx</code>.</p>

> [!NOTE]
> Needs Node 24+, pnpm 11.21+ and Docker. Set a real <code>AUTH_SECRET</code> in <code>.env</code>. The step-by-step, ports, accounts and what to do when it doesn't come up are in <a href="docs/quick-start.md">docs/quick-start.md</a>.

```sh
pnpm install
cp .env.example .env                 # then set AUTH_SECRET
pnpm infra up                        # the local stack
pnpm db migrate && pnpm seed:dev
pnpm dev                             # web + worker + realtime
# sign up at http://localhost:23000/sign-up · mail in Mailpit at http://localhost:28025
```

<p align="center"><img src="docs/readme/divider.svg" width="100%" height="48" alt=""></p>

<h3 align="center">How it works</h3>
<p align="center">A package imports from its left, never its right.</p>

```mermaid
flowchart LR
  errors --> core --> permissions & observability --> contracts --> asset & content
  asset & content --> application --> infrastructure --> auth --> composition --> api-server
  api-server --> ui --> api-client --> query --> feature --> web-shell --> web-server
  web-server --> apps["apps: web, worker, realtime"]
```

<table>
  <tr>
    <td width="33%" align="center" valign="top"><b>application</b><br><sub>The domain: no framework, no logging.</sub></td>
    <td width="33%" align="center" valign="top"><b>infrastructure</b><br><sub>Organised by vendor, so swapping one deletes a folder.</sub></td>
    <td width="33%" align="center" valign="top"><b>composition</b><br><sub>The DI root, the only place an adapter is named; apps stay thin.</sub></td>
  </tr>
</table>

<table>
  <tr>
    <td width="33%" align="center" valign="top"><b>One Postgres</b><br><sub>Dialled directly, but every table still partitioned and <code>DATABASE_URL</code> written for a pooler.</sub></td>
    <td width="33%" align="center" valign="top"><b>One Redis</b><br><sub><code>noeviction</code>, because it holds the queue as well as the cache.</sub></td>
    <td width="33%" align="center" valign="top"><b>Ready to grow</b><br><sub>The replica, second Redis, Loki and ClickHouse come back by their pages in <a href="docs/scale/index.md">docs/scale/</a>.</sub></td>
  </tr>
</table>

<p align="center"><img src="docs/readme/divider.svg" width="100%" height="48" alt=""></p>

<h3 align="center">Development</h3>
<p align="center">Before committing, and where the docs are.</p>

```sh
pnpm check architecture          # needs pnpm build:packages and a web build
pnpm typecheck && pnpm lint && pnpm test
pnpm ops                         # every other task
```

```
AGENTS.md          the brief every coding agent reads first
docs/ai/           a task router, the rulebook and the run books
docs/opinions/     what to call a thing, where it goes, which store owns it
docs/infra/        the running stack, and what to check when it is wrong
docs/explained/    a plain-language guide for newcomers
apps/              web (tanstack, next), worker, realtime
packages/          the layered packages, each with its own docs/
```

<p align="center"><img src="docs/readme/divider.svg" width="100%" height="48" alt=""></p>

<h3 align="center">loadbearing lite</h3>
<p align="center"><a href="#loadbearing-lite">Back to top</a> &nbsp;·&nbsp; <a href="docs/quick-start.md">Quick start</a> &nbsp;·&nbsp; <a href="docs/explained/index.md">The guide</a> &nbsp;·&nbsp; <a href="AGENTS.md">For agents</a></p>
<p align="center"><sub>Made by <a href="https://github.com/sami999khan999">sami999khan999</a></sub></p>
