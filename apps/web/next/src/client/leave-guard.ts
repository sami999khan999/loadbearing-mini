"use client";

import { useRouter } from "~/import.js";
import { useCallback, useEffect, useState } from "./import.js";

export interface LeaveGuard {
  // A navigation is waiting on the reader's answer.
  readonly blocked: boolean;
  readonly proceed: () => void;
  readonly reset: () => void;
}

// TanStack's `useBlocker` for unsaved work: an in-app link click is caught before Next's
// router sees it, and a tab close asks. Back and forward are not: docs/reference/data-loading.md.
export function useLeaveGuard(dirty: boolean): LeaveGuard {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    // Capture phase, so it runs before `next/link`'s own handler routes the click.
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor =
        event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      const href = anchor?.getAttribute("href");
      if (!anchor || !href || anchor.target === "_blank" || !href.startsWith("/")) return;
      event.preventDefault();
      event.stopPropagation();
      setPending(href);
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty]);

  const proceed = useCallback(() => {
    if (pending) router.push(pending);
    setPending(null);
  }, [pending, router]);
  const reset = useCallback(() => setPending(null), []);

  return { blocked: pending !== null, proceed, reset };
}
