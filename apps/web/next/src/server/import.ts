// **The second of this app's two outside surfaces**, and the only place under
// `apps/web/next/src` allowed to name the server graph. See docs/reference/import-surfaces.md.

// ── @loadbearing/web-server ──────────────────────────────────────────────────
// Everything framework-neutral on the server, shared with the TanStack app.
export {
  AppearanceSnapshotReader,
  type Container,
  CorsPolicy,
  DocPlatformReader,
  EndpointSet,
  InvitationPreviewReader,
  type InvitationSnapshot,
  type PlatformDocReading,
  type PlatformDocSpaces,
  RpcClientFactory,
  SecurityHeaderPolicy,
  SessionSnapshotReader,
  WebContainer,
} from "@loadbearing/web-server";
export { headers } from "next/headers";
export { notFound, redirect } from "next/navigation";
// ── next ─────────────────────────────────────────────────────────────────────
export { type NextRequest, NextResponse } from "next/server";

// ── react ────────────────────────────────────────────────────────────────────
// Per-request memoisation in a server component tree: the scope below is built once per
// request however many layouts and pages ask for it.
export { cache } from "react";
