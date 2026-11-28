import type { Container, CorsPolicy, EndpointSet } from "./import.js";

export interface ServerGraph {
  readonly env: typeof import("~/env.js").Env;
  readonly container: Container;
  readonly cors: CorsPolicy;
  readonly endpoints: EndpointSet;
}

let held: Promise<ServerGraph> | undefined;

// On first request, not at import: `next build` imports every route to read its config,
// and a module-load `Env` parse would fail a build that has no `.env`. See docs/reference/env.md.
export function server(): Promise<ServerGraph> {
  held ??= (async () => {
    const [{ Env }, { CorsPolicy, EndpointSet, WebContainer }] = await Promise.all([
      import("~/env.js"),
      import("./import.js"),
    ]);
    const container = WebContainer.held(Env.containerConfig(), Env.shutdownGraceMs);
    // The one origin allowlist, the same one Better Auth's CSRF check reads.
    const cors = new CorsPolicy(Env.trustedOrigins);
    return { env: Env, container, cors, endpoints: new EndpointSet(container, cors) };
  })();
  return held;
}
