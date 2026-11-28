"use client";

import { useMemo } from "~/client/import.js";
import {
  HydrationBoundary,
  MessageProvider,
  MessageStore,
  type ReactNode,
  StaticContentSource,
} from "~/import.js";
import type { PageState } from "~/server/guard.js";

// A page's client half: the copy its server half ensured, and the queries it prefetched.
// The page's `MessageProvider` shadows the shell's, so `t()` sees both sets of namespaces.
export function PageScope({ state, children }: { state: PageState; children: ReactNode }) {
  const messages = useMemo(
    () => new MessageStore(new StaticContentSource(), state.messages),
    [state.messages],
  );

  return (
    <MessageProvider messages={messages}>
      <HydrationBoundary state={state.queries}>{children}</HydrationBoundary>
    </MessageProvider>
  );
}
