import { PageScope } from "~/client/page-scope.js";
import { type ClientNamespace, PLATFORM_ROUTE_PERMISSION, PlatformQueries } from "~/import.js";
import { Guard, Shell } from "~/server/guard.js";
import { PlatformStatusScreen } from "./platform-status.screen.js";

const MESSAGES = ["platform"] as const satisfies readonly ClientNamespace[];

// Behind `platform.status.read` — the key the procedure is gated on and the use-case
// asserts. A tenant owner is redirected, which is the tier working. See doc 23.
export default async function Page() {
  const scope = await Guard.permission(PLATFORM_ROUTE_PERMISSION.status);
  const state = await Guard.load(
    scope,
    [...Shell.PLATFORM, ...MESSAGES],
    [() => scope.queryClient.ensureQueryData(PlatformQueries.status(scope.api))],
  );

  return (
    <PageScope state={state}>
      <PlatformStatusScreen />
    </PageScope>
  );
}
