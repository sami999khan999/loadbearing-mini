"use client";

import { AccountClient, AuthClient, Endpoint, OrganizationClient } from "~/import.js";
import { useMemo } from "./import.js";

// Memoised: a bare `new` in a component body builds a fresh Better Auth client, and a
// fresh mutation identity, on every keystroke.
export function useAuthClient(): AuthClient {
  return useMemo(() => new AuthClient({ baseUrl: Endpoint.auth }), []);
}

export function useOrganizationClient(auth: AuthClient): OrganizationClient {
  return useMemo(() => new OrganizationClient(auth), [auth]);
}

// One Better Auth instance behind both, so a fetch here and a `getSession()` there share
// the same cookie handling and the same plugin set.
export function useAccountClient(auth: AuthClient): AccountClient {
  return useMemo(() => new AccountClient(auth), [auth]);
}
