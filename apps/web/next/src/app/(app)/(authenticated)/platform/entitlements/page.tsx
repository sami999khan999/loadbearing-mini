import { PageScope } from "~/client/page-scope.js";
import { type ClientNamespace, PLATFORM_ROUTE_PERMISSION, PlatformQueries } from "~/import.js";
import { Guard, Shell } from "~/server/guard.js";
import { PlatformEntitlementsScreen } from "./platform-entitlements.screen.js";

const MESSAGES = ["platform"] as const satisfies readonly ClientNamespace[];

// Read, not manage: seeing what an org is entitled to is how support answers "why can't
// they". The editing controls render only for `platform.entitlement.manage`.
export default async function Page() {
  const scope = await Guard.permission(PLATFORM_ROUTE_PERMISSION.entitlements);
  const state = await Guard.load(
    scope,
    [...Shell.PLATFORM, ...MESSAGES],
    [() => scope.queryClient.ensureQueryData(PlatformQueries.plans(scope.api))],
  );

  return (
    <PageScope state={state}>
      <PlatformEntitlementsScreen />
    </PageScope>
  );
}
