import { Container, type ContainerConfig } from "../import.js";

// Held on `globalThis`: a dev server can evaluate a module again after an edit, and a
// second container would be a second set of pools and Redis sockets beside the first.
const held = globalThis as { loadbearingContainer?: Container; loadbearingDisposal?: true };

// One per process. Per request would open a pool per request and exhaust Postgres in
// seconds — see docs/reference/web-container.md.
export class WebContainer {
  private constructor() {}

  public static held(config: ContainerConfig, shutdownGraceMs: number): Container {
    held.loadbearingContainer ??= new Container(config);
    const container = held.loadbearingContainer;

    // Disposed once the server has let its last request finish, then exit: disposing at
    // the signal closes pools under live requests. See docs/reference/web-container.md.
    if (!held.loadbearingDisposal) {
      held.loadbearingDisposal = true;
      process.once("SIGTERM", () => {
        setTimeout(() => {
          void container.dispose().finally(() => process.exit(0));
        }, shutdownGraceMs);
      });
    }

    return container;
  }
}
