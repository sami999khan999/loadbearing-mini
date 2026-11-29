import { server } from "~/server/container.js";

// Per request, never prerendered: every answer depends on the database or the reader.
export const dynamic = "force-dynamic";

// Every method, as TanStack's `ANY`: oRPC answers on its own path and CORS preflights here.
const handle = async (request: Request): Promise<Response> =>
  (await server()).endpoints.rpc(request);

export {
  handle as DELETE,
  handle as GET,
  handle as HEAD,
  handle as OPTIONS,
  handle as PATCH,
  handle as POST,
  handle as PUT,
};
