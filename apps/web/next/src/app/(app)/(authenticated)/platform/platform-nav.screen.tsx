"use client";

import { useAuthClient, useOrganizationClient } from "~/client/auth.js";
import { useSessionRefresh } from "~/client/session-refresh.js";
import { Link, OrganizationMutations, PlatformNav } from "~/import.js";

export function PlatformNavScreen() {
  const auth = useAuthClient();
  const organization = useOrganizationClient(auth);
  const refresh = useSessionRefresh();

  // The same refresh a switch from the header runs, landing back on the platform pages.
  const switchTo = OrganizationMutations.useSwitch(organization, () => refresh("/platform"));

  return (
    <PlatformNav
      renderLink={(href, label) => <Link href={href}>{label}</Link>}
      onOpenPlatform={(organizationId) => switchTo.mutate({ organizationId })}
      opening={switchTo.isPending}
    />
  );
}
