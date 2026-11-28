import {
  ApiClient,
  type AppearanceSnapshot,
  ContentSource,
  createQueryClient,
  MessageStore,
  type QueryClient,
  type SessionSnapshot,
  StaticContentSource,
} from "~/import.js";
import { server } from "./container.js";
import {
  AppearanceSnapshotReader,
  cache,
  headers,
  RpcClientFactory,
  SessionSnapshotReader,
} from "./import.js";

// The path `proxy.ts` copies onto the request, because a server component is never told
// the URL it renders. A guard needs it to send a reader back after sign-in.
export const PATH_HEADER = "x-loadbearing-path";

export interface RequestScope {
  readonly headers: Headers;
  // Path and search, the shape `RedirectSearch` accepts.
  readonly path: string;
  readonly session: SessionSnapshot;
  readonly appearance: AppearanceSnapshot;
  readonly api: ApiClient;
  readonly queryClient: QueryClient;
  readonly messages: MessageStore;
}

// Once per request, shared by every layout and page that asks: React's `cache` is scoped
// to one render. Never module scope — that is a cross-tenant leak.
export const requestScope = cache(async (): Promise<RequestScope> => {
  const [incoming, { container }] = await Promise.all([headers(), server()]);
  const plain = new Headers(incoming);
  const session = await new SessionSnapshotReader(container).read(plain);
  const appearance = AppearanceSnapshotReader.read(plain);

  // In process, with the real headers: `principalMiddleware` resolves from them.
  const transport = ApiClient.inProcess(RpcClientFactory.inProcess(container, plain));
  const { queryClient, apiClient } = createQueryClient({ transport });

  const messages = new MessageStore(
    new StaticContentSource(),
    MessageStore.empty(appearance.locale),
  );
  await messages.ensure(ContentSource.SHELL);

  return {
    headers: plain,
    path: plain.get(PATH_HEADER) ?? "/",
    session,
    appearance,
    api: apiClient,
    queryClient,
    messages,
  };
});
