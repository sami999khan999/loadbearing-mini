import { server } from "~/server/container.js";

// Per request, never prerendered: every answer depends on the database or the reader.
export const dynamic = "force-dynamic";

type Splat = { params: Promise<{ path?: string[] }> };
const splat = async ({ params }: Splat): Promise<string> => ((await params).path ?? []).join("/");

// A doc image, as a redirect to a signed URL for whoever may read its page.
export const GET = async (request: Request, context: Splat): Promise<Response> =>
  (await server()).endpoints.docImage(request, await splat(context));
