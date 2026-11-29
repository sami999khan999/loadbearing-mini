import { createFileRoute } from "@tanstack/react-router";
import { endpoints } from "~/server/container.js";

// The web push service worker, at the root so its scope is the whole app. No `.js` in the
// path: the dev server claims any `.js` path as a module and answers 404.
export const Route = createFileRoute("/push-worker")({
  server: { handlers: { GET: () => endpoints.pushWorker() } },
});
