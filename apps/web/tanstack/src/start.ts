import { createCsrfMiddleware, createMiddleware, createStart } from "@tanstack/react-start";
import { Env } from "~/env.js";
import { SecurityHeaderPolicy } from "~/server/import.js";

// Every request the web server answers, routes and `/api/*` alike, leaves with the
// security headers. See apps/web/tanstack/docs/reference/security-headers.md.
const securityHeaders = createMiddleware().server(async ({ next }) => {
  const result = await next();
  return { ...result, response: SecurityHeaderPolicy.apply(result.response, Env.isSecure) };
});

// Server functions are same-origin RPC with no other origin check. All read today; this
// refuses a cross-site call before one writes. `/api/*` checks its own origins.
const csrf = createCsrfMiddleware({ filter: (ctx) => ctx.handlerType === "serverFn" });

export const startInstance = createStart(() => ({ requestMiddleware: [csrf, securityHeaders] }));
