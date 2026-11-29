"use client";

import { useCallback } from "~/client/import.js";
import { useQueryClient, useRouter } from "~/import.js";

// Clear the cache, then navigate and re-render the tree on the server — in that order.
// Reversed, one frame renders the previous tenant's rows under the new tenant's session.
export function useSessionRefresh(): (to: string) => void {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useCallback(
    (to: string) => {
      queryClient.clear();
      router.replace(to);
      // The root layout read the session; a navigation alone keeps the layout it shares.
      router.refresh();
    },
    [queryClient, router],
  );
}

// Sign-in is the one that must *not* clear: nothing in the cache belongs to a previous
// session, and clearing it throws away what the shell just loaded.
export function useCompleteSignIn(): (to: string) => void {
  const router = useRouter();
  return useCallback(
    (to: string) => {
      router.replace(to);
      router.refresh();
    },
    [router],
  );
}
