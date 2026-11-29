import { server } from "~/server/container.js";

// Per request, never prerendered: every answer depends on the database or the reader.
export const dynamic = "force-dynamic";

// Better Auth and CORS, both inside `EndpointSet.auth`.
const handle = async (request: Request): Promise<Response> =>
  (await server()).endpoints.auth(request);

export {
  handle as DELETE,
  handle as GET,
  handle as HEAD,
  handle as OPTIONS,
  handle as PATCH,
  handle as POST,
  handle as PUT,
};
