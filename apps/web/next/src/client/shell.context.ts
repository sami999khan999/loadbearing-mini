"use client";

import { createContext, useContext } from "~/client/import.js";
import type { AppearanceStore, SessionSnapshot } from "~/import.js";

export interface ShellValue {
  readonly appearance: AppearanceStore;
  // The snapshot the root layout read, for the few screens that need more than the
  // `SessionProvider` exposes: whether Google sign-in is on, the active tenant.
  readonly session: SessionSnapshot;
}

export const ShellContext = createContext<ShellValue | null>(null);

export function useShell(): ShellValue {
  const value = useContext(ShellContext);
  if (!value) throw new Error("useShell must be used inside <Providers>.");
  return value;
}
