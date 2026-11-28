import { createFileRoute } from "@tanstack/react-router";
import { endpoints } from "~/server/container.js";

// Readiness, not liveness. See packages/web-server/docs/reference/endpoints.md.
export const Route = createFileRoute("/api/health")({
  server: { handlers: { GET: () => endpoints.health() } },
});
