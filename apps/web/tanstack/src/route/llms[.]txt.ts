import { createFileRoute } from "@tanstack/react-router";
import { endpoints } from "~/server/container.js";

// Every public page, one line each, linking its Markdown.
export const Route = createFileRoute("/llms.txt")({
  server: { handlers: { GET: ({ request }) => endpoints.llmsTxt(request) } },
});
