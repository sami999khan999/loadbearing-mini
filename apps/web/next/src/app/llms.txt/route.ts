import { server } from "~/server/container.js";

// Per request, never prerendered: every answer depends on the database or the reader.
export const dynamic = "force-dynamic";

// Every public page, one line each, linking its Markdown.
export const GET = async (request: Request): Promise<Response> =>
  (await server()).endpoints.llmsTxt(request);
