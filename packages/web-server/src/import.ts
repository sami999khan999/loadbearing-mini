// The one outside surface. Server-only: nothing in a browser bundle may import this
// package, and the Biome boundary bans it outside each web app's `src/server/`.

// ── @loadbearing/api-client ──────────────────────────────────────────────────
export type { AppClient, AppClientContext } from "@loadbearing/api-client";

// ── @loadbearing/api-server ──────────────────────────────────────────────────
// The routers both web apps mount. The stream router only types the in-process client;
// `apps/realtime` serves it.
export { appRouter, RealtimeRouter } from "@loadbearing/api-server";

// ── @loadbearing/composition ─────────────────────────────────────────────────
export { Container, type ContainerConfig } from "@loadbearing/composition";

// ── @loadbearing/contracts ───────────────────────────────────────────────────
export type {
  DocNavNodeDto,
  DocReadingDto,
  DocSearchHitDto,
  DocSpaceDto,
  OrganizationId,
  UserId,
} from "@loadbearing/contracts";
export { Identifiers } from "@loadbearing/contracts";

// ── @loadbearing/permissions ─────────────────────────────────────────────────
export { CapabilitySet, FlagRegistry } from "@loadbearing/permissions";

// ── @loadbearing/web-shell ───────────────────────────────────────────────────
export {
  type AppearanceSnapshot,
  AppearanceStore,
  DocCachePolicy,
  type SessionSnapshot,
} from "@loadbearing/web-shell";

// ── @orpc/server ─────────────────────────────────────────────────────────────
// `createRouterClient` only. Never `EventPublisher`: it is oRPC's in-process fan-out, and
// reaching for it would put a second, replica-local realtime path beside the Redis one.
export { createRouterClient } from "@orpc/server";

// ── @orpc/server/fetch ───────────────────────────────────────────────────────
// The Fetch adapter, which both web frameworks speak.
export { RPCHandler } from "@orpc/server/fetch";

// ── zod ──────────────────────────────────────────────────────────────────────
export { z } from "zod";
