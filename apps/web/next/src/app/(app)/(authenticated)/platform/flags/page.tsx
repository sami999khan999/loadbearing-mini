import { PageScope } from "~/client/page-scope.js";
import { type ClientNamespace, PLATFORM_ROUTE_PERMISSION, PlatformQueries } from "~/import.js";
import { Guard, Shell } from "~/server/guard.js";
import { PlatformFlagsScreen } from "./platform-flags.screen.js";

const MESSAGES = ["platform"] as const satisfies readonly ClientNamespace[];

// Read, not manage: seeing which flags exist is how an operator finds out what is rolling
// out. The switches render only for `platform.flag.manage`.
export default async function Page() {
  const scope = await Guard.permission(PLATFORM_ROUTE_PERMISSION.flags);
  const state = await Guard.load(
    scope,
    [...Shell.PLATFORM, ...MESSAGES],
    [() => scope.queryClient.ensureQueryData(PlatformQueries.flags(scope.api))],
  );

  return (
    <PageScope state={state}>
      <PlatformFlagsScreen />
    </PageScope>
  );
}
