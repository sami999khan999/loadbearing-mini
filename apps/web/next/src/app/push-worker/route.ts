import { server } from "~/server/container.js";

// Per request, never prerendered: every answer depends on the database or the reader.
export const dynamic = "force-dynamic";

// The web push service worker, at the root so its scope is the whole app.
export const GET = async (): Promise<Response> => (await server()).endpoints.pushWorker();
