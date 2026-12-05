# Quick start

> **Requirements:** Node ≥ 24, pnpm ≥ 11.21, Docker running.

```bash
pnpm install
node -e "require('fs').copyFileSync('.env.example', '.env')"   # then set AUTH_SECRET
pnpm infra up                                                  # the whole local stack
pnpm db migrate && pnpm seed:dev
pnpm dev                                                       # web + worker + realtime
```

Open **http://localhost:23000/sign-up**; the verification mail lands in Mailpit at
**http://localhost:28025**.

- **`.env`:** copy the template whole — `apps/web/tanstack/src/env.ts` parses the full schema at load, so a
  missing key fails boot. Set a real `AUTH_SECRET` (`openssl rand -hex 32`); `change-me` is too
  short. Search needs no key: `EMBEDDING_PROVIDER=none` is Postgres full-text, `openai` or `gemini`
  switch to embeddings ([reference/embedding](../packages/infrastructure/docs/reference/embedding.md)).
- **Ports** are the well-known ones with a `2` in front (`POSTGRES_PORT` `REDIS_PORT` `S3_PORT`
  `MINIO_CONSOLE_PORT` `SMTP_PORT` `MAILPIT_UI_PORT` `WEB_PORT`), all in the root `.env`. Change a
  `*_PORT` and the URL dialling it together — `check architecture` §27 fails if they disagree. For the
  web app change `WEB_PORT`, and `APP_BASE_URL`, `AUTH_URL` and `AUTH_TRUSTED_ORIGINS` with it.
- **Infrastructure:** five containers — Postgres + pgvector, one Redis (`noeviction`, since it holds
  the queue), MinIO with its one-shot bucket init, Mailpit. Wait for `node tooling/scripts/compose.mjs
  ps` to show healthy. See [`docs/infra/`](../docs/infra/index.md).
- **`seed:prod`** creates the `loadbearing` platform organization, its roles, and a docs space per
  docs tree (read by platform staff at `/doc`). **`seed:dev`** adds a verified platform admin,
  `admin@loadbearing.test`, and prints its password once (`ADMIN_PASSWORD` sets one). Every other
  task is `pnpm ops <task>`; `pnpm ops` alone lists them.

| Service | Address |
|---|---|
| 🌐 Web app | http://localhost:23000 |
| 📬 Mailpit | http://localhost:28025 |
| 🪣 MinIO console | http://localhost:29001 |
| 💓 Readiness probe | http://localhost:23000/api/health |
| 🗃️ Drizzle Studio | `pnpm db studio` |

> [!IMPORTANT]
> Every message is a job on `QueueName.MAIL`, so **nothing reaches Mailpit unless the worker runs**
> (`pnpm dev` starts it). See [`mail-pipeline.md`](../packages/composition/docs/reference/mail-pipeline.md).

## Accounts and organizations

**No session is issued without a membership**; `AUTH_ENROLMENT_MODE` decides how you get one:

| Mode | What happens on sign-up |
|---|---|
| `personal` *(default)* | You become `owner` of a new organization with the four system roles. The only mode that works on an empty database. |
| `bootstrap` | Everyone joins the organization `BOOTSTRAP_ORGANIZATION_SLUG` names; the first becomes `owner`. |
| `invite` | Invitation only — the production posture. |

A pending invitation always wins. To try the gates: invite a second address from `/settings/members`
and accept in another browser profile — that `member` is sent to `/forbidden` from `/settings/roles`.

## Before committing

```bash
pnpm check architecture   # needs pnpm build:packages + a web build, or two assertions skip
pnpm typecheck && pnpm lint && pnpm test
```

| Symptom | Cause |
|---|---|
| 500 on the first request, `ZodError` naming env keys | `.env` missing or incomplete |
| `/api/health` returns 503 | A container is down, or a `.env` URL names the wrong host port |
| `ECONNREFUSED` from `db migrate` | Postgres not healthy yet, or the port is taken |
| Signed up, still signed-out | No membership — `bootstrap` without seed/slug, or `invite` with no invitation |
