---
title: Settings saved on the platform page
description: How provider keys, models and limits saved on the platform Settings page override .env without a restart — the precedence rule, the one-minute recheck, write-only keys, the reindex a new embedding model needs, and why Better Auth is rebuilt for Google.
---

# Settings saved on the platform page

Some `.env` values are changed often enough that a redeploy is the wrong tool for it. Rotating an
OpenRouter key and trying another model are examples. The platform **Settings** page
(`/platform/settings`, `platform.settings.read` / `.manage`) overrides these values:

| Group | Keys it overrides |
|---|---|
| `assistant` | `ASSISTANT_PROVIDER`, `ASSISTANT_API_KEY`, `ASSISTANT_MODEL`, `ASSISTANT_ENDPOINT`, `ASSISTANT_MAX_OUTPUT_TOKENS`, `ASSISTANT_ORG_DAILY_TOKENS`, `ASSISTANT_ACTIVE_PER_USER` |
| `embedding` | `EMBEDDING_PROVIDER`, `EMBEDDING_API_KEY`, `EMBEDDING_MODEL` |
| `google_auth` | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` |

Everything else stays in `.env`. Some values must exist before the app can boot (database, Redis,
`AUTH_SECRET`). `EMBEDDING_DIMENSIONS` is the width of the `vector` column. The worker sizes
`WORKER_ASSISTANT_*` once, when it starts.

## Precedence: saved row, then `.env`, then the code default

`platform_settings` holds one catalog row per group. **A null field means "the deployment's value"**, so
a row overrides only the fields that were saved. An absent row means every field comes from `.env`, so a
deployment that never opens the page behaves as it did before the table existed. "Reset to the environment"
deletes the row. The page shows each field's source (`saved` or `env`) beside the value in force.

## Reaching every process without a restart

`PlatformSettingsResolver` (application) merges the rows over `DeploymentSettings`, which the
container builds from its config. It re-reads at most once a minute, and only one read is in flight at a
time. If a read fails it keeps the last values it had. A save invalidates the resolver in its own process,
and every other process sees the change within a minute.

Two resolvers in `src/provider/` turn those values into adapters, through `ProviderFactory`:

- `ProviderAssistantModelResolver` (`AssistantModelResolver`) returns the model and the limits. It
  rebuilds the adapter only when the provider, key, model or endpoint changes. A limit change reuses it.
- `ProviderSearchModeResolver` (`AiSearchModeResolver`) returns the `SearchMode`.

Use-cases ask on each call and never hold the adapter they booted with. This has two consequences:

- **The worker always registers the `assistant` lane.** With provider `none`, `send` answers `NOT_FOUND`.
  A job still queued from before the switch settles its answer `failed` without retrieving anything.
- **A new embedding provider or model queues a `reembed` job per tenant**, deduped exactly as
  `pnpm ops ai-reindex` dedupes them. Search reads only the active model's vectors. Until a tenant's job
  finishes, search by meaning misses that tenant's older chunks, and full-text search is unaffected.

## Keys are write-only

Each group stores one key (`secret_ciphertext`), sealed with AES-256-GCM under `SETTINGS_SECRET_KEY`. That
key is separate from `AUTH_SECRET`, so rotating one never breaks the other.
Without it, the page still saves models and limits but refuses a key.

- **A read never returns a key.** The view says `set` and gives its source. The audit entry lists the
  saved field names and `keyChanged`, never the key itself.
- In a save, an absent key keeps the stored one, `null` clears it (falling back to `.env`'s), and a string
  replaces it.
- **A key that will not decrypt** (after a rotated key) falls back to `.env`'s key and logs
  `platform.settings.unusable` when the adapter is rebuilt.

## Why Better Auth is rebuilt for Google

Better Auth reads `socialProviders` once, at construction. `Container.currentAuth()` rebuilds the instance
when the effective Google pair changes, and `/api/auth/*` is the one caller that asks for it. Sessions are
rows in Postgres signed with `AUTH_SECRET`, so the old instance, still held by the session resolver, reads
the same sessions. `googleSignInEnabled()` decides on each request whether the sign-in page shows the
button.
