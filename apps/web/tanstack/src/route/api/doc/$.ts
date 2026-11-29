import { createFileRoute } from "@tanstack/react-router";
import { endpoints } from "~/server/container.js";

// A public page's Markdown, for "Open in …" and agents.
export const Route = createFileRoute("/api/doc/$")({
  server: { handlers: { GET: ({ params }) => endpoints.docMarkdown(params._splat ?? "") } },
});
