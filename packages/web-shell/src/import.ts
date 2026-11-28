// The one outside surface. Client-safe by construction: both web apps' browser bundles
// import this package, so a server-only module named here is the leak.

// ── @loadbearing/content ─────────────────────────────────────────────────────
export { type Locale, Locales } from "@loadbearing/content";

// ── @loadbearing/contracts ───────────────────────────────────────────────────
export type { DocReadingDto } from "@loadbearing/contracts";

// ── @loadbearing/errors ──────────────────────────────────────────────────────
export { ErrorNormalizer } from "@loadbearing/errors";

// ── @loadbearing/feature ─────────────────────────────────────────────────────
export type { SessionUser } from "@loadbearing/feature";

// ── @loadbearing/permissions ─────────────────────────────────────────────────
export {
  CapabilitySet,
  type CapabilitySetDto,
  type FlagKey,
  type PermissionKey,
  PLATFORM_ROUTE_PERMISSION,
  ROUTES,
} from "@loadbearing/permissions";

// ── @loadbearing/ui ──────────────────────────────────────────────────────────
export {
  type FontKey,
  FontRegistry,
  type ModeKey,
  type ModePreference,
  ModeRegistry,
  type ThemeKey,
  ThemeRegistry,
} from "@loadbearing/ui";

// ── @tanstack/react-query ────────────────────────────────────────────────────
export type { DehydratedState } from "@tanstack/react-query";

// ── zod ──────────────────────────────────────────────────────────────────────
export { z } from "zod";
