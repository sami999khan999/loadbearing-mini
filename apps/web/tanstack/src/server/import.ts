// **The second of this app's two outside surfaces**, and the only place under
// `apps/web/tanstack/src` allowed to name the server graph. See docs/reference/import-surfaces.md.

// ── @loadbearing/web-server ──────────────────────────────────────────────────
// Everything framework-neutral on the server: the container, the endpoints, the readers
// behind each server function, and the in-process client SSR calls through.
export {
  AppearanceSnapshotReader,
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
