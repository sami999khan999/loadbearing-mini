import { createFileRoute } from "@tanstack/react-router";
import { endpoints } from "~/server/container.js";

// Better Auth and CORS, both inside `EndpointSet.auth`. See packages/web-server/docs/reference/endpoints.md.
export const Route = createFileRoute("/api/auth/$")({
  server: { handlers: { ANY: ({ request }) => endpoints.auth(request) } },
});
