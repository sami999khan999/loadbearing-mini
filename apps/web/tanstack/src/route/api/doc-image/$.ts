import { createFileRoute } from "@tanstack/react-router";
import { endpoints } from "~/server/container.js";

// A doc image, as a redirect to a signed URL for whoever may read its page.
export const Route = createFileRoute("/api/doc-image/$")({
  server: {
    handlers: { GET: ({ request, params }) => endpoints.docImage(request, params._splat ?? "") },
  },
});
