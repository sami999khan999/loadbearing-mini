import { PageScope } from "~/client/page-scope.js";
import { type ClientNamespace, RoleQueries } from "~/import.js";
import { Guard, Shell } from "~/server/guard.js";
import { RolesScreen } from "./roles.screen.js";

const MESSAGES = ["role"] as const satisfies readonly ClientNamespace[];

// The same page and limit `RoleMatrix` asks for, so its query reads the cache this page
// filled rather than issuing a second request after hydration.
const PAGE = { limit: 25, offset: 0 } as const;

// Behind `rbac.role.read` — the same key the procedure is gated on and the use-case asserts.
// Both reads run in process, with the request's own headers.
export default async function Page() {
  const scope = await Guard.permission("rbac.role.read");
  const state = await Guard.load(
    scope,
    [...Shell.AUTHENTICATED, ...MESSAGES],
    [
      () => scope.queryClient.ensureQueryData(RoleQueries.list(scope.api, PAGE)),
      () => scope.queryClient.ensureQueryData(RoleQueries.entitlement(scope.api)),
    ],
  );

  return (
    <PageScope state={state}>
      <RolesScreen />
    </PageScope>
  );
}
