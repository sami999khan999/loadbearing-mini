import { Env } from "~/env.js";
import { CorsPolicy, EndpointSet, WebContainer } from "./import.js";

// One per process, and disposed after the server's last request — see
// packages/web-server/docs/reference/web-container.md.
export const container = WebContainer.held(Env.containerConfig(), Env.shutdownGraceMs);

// The one origin allowlist, the same one Better Auth's CSRF check reads.
export const cors = new CorsPolicy(Env.trustedOrigins);

export const endpoints = new EndpointSet(container, cors);
