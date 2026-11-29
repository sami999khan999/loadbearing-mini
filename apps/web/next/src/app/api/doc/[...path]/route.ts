import { server } from "~/server/container.js";

// Per request, never prerendered: every answer depends on the database or the reader.
export const dynamic = "force-dynamic";

type Splat = { params: Promise<{ path?: string[] }> };
const splat = async ({ params }: Splat): Promise<string> => ((await params).path ?? []).join("/");

// A public page's Markdown, for "Open in …" and agents.
export const GET = async (_request: Request, context: Splat): Promise<Response> =>
  (await server()).endpoints.docMarkdown(await splat(context));
