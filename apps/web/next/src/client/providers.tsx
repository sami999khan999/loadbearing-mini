"use client";

import { useMemo, useState } from "~/client/import.js";
import {
  ApiClient,
  ApiClientProvider,
  type AppearanceSnapshot,
  AppearanceStore,
  CookieAuthStrategy,
  createQueryClient,
  Endpoint,
  isServer,
  MessageProvider,
  type MessageSnapshot,
  MessageStore,
  PageScrollbar,
  QueryClientProvider,
  type ReactNode,
  SessionProvider,
  type SessionSnapshot,
  StaticContentSource,
} from "~/import.js";
import { ShellContext } from "./shell.context.js";

type Runtime = ReturnType<typeof createQueryClient>;

// One for the tab, and one per server render: a module-scope client during SSR serves one
// reader's cache to the next, which under this permission model is a cross-tenant leak.
let browserRuntime: Runtime | undefined;
function runtime(): Runtime {
  const make = () =>
    createQueryClient({
      transport: ApiClient.overHttp(Endpoint.rpc, new CookieAuthStrategy(), Endpoint.realtime),
    });
  if (isServer) return make();
  browserRuntime ??= make();
  return browserRuntime;
}

export interface ProvidersProps {
  readonly session: SessionSnapshot;
  readonly appearance: AppearanceSnapshot;
  // The shell's namespaces. A page adds its own below, through `<PageScope>`.
  readonly messages: MessageSnapshot;
  readonly children: ReactNode;
}

// Everything the TanStack app's root route provides, in the same order. A new snapshot —
// after a sign-in or a locale change refreshes the tree — rebuilds the store it feeds.
export function Providers({ session, appearance, messages, children }: ProvidersProps) {
  const [{ queryClient, apiClient }] = useState(runtime);
  const store = useMemo(() => new MessageStore(new StaticContentSource(), messages), [messages]);
  const appearanceStore = useMemo(() => {
    const restored = new AppearanceStore();
    restored.restore(appearance);
    return restored;
  }, [appearance]);
  const shell = useMemo(
    () => ({ appearance: appearanceStore, session }),
    [appearanceStore, session],
  );

  return (
    <PageScrollbar>
      <QueryClientProvider client={queryClient}>
        <ApiClientProvider client={apiClient}>
          <MessageProvider messages={store}>
            <SessionProvider
              user={session.user}
              capabilities={session.capabilities}
              isPlatformOrganization={session.isPlatformOrganization}
              flags={session.flags}
            >
              <ShellContext.Provider value={shell}>{children}</ShellContext.Provider>
            </SessionProvider>
          </MessageProvider>
        </ApiClientProvider>
      </QueryClientProvider>
    </PageScrollbar>
  );
}
