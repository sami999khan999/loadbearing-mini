import {
  type AppClient,
  type AppClientContext,
  appRouter,
  type Container,
  createRouterClient,
  RealtimeRouter,
} from "../import.js";

// The whole contract, so the client fits `AppClient`. SSR never opens a stream, and
// `/api/rpc` does not serve one: see `app.router.ts` in api-server.
const inProcessRouter = { ...appRouter, realtime: RealtimeRouter.all };

// SSR without a network hop. **Pass the real request headers** — in-process skips
// serialisation and nothing else. See docs/reference/readers.md.
export class RpcClientFactory {
  private constructor() {}

  public static inProcess(container: Container, headers: Headers): AppClient {
    // The client context is named even though nothing in process reads it: `AppClient`
    // carries it since the retry plugin landed, and a client without it does not fit.
    return createRouterClient<typeof inProcessRouter, AppClientContext>(inProcessRouter, {
      context: { container, headers },
    });
  }
}
