import { server } from "~/server/container.js";

// Per request, never prerendered: every answer depends on the database or the reader.
export const dynamic = "force-dynamic";

// Readiness, not liveness. See packages/web-server/docs/reference/endpoints.md.
export const GET = async (): Promise<Response> => (await server()).endpoints.health();
