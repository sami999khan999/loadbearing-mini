import { createFileRoute } from "@tanstack/react-router";
import { endpoints } from "~/server/container.js";

// A platform space's whole tree, immutable per version.
export const Route = createFileRoute("/api/doc-nav/$")({
  server: {
    handlers: { GET: ({ request, params }) => endpoints.docNav(request, params._splat ?? "") },
  },
});
