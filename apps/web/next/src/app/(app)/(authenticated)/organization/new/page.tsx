import { PageScope } from "~/client/page-scope.js";
import type { ClientNamespace } from "~/import.js";
import { Guard, Shell } from "~/server/guard.js";
import { NewOrganizationScreen } from "./new-organization.screen.js";

const MESSAGES = ["organization"] as const satisfies readonly ClientNamespace[];

// Session-gated only: founding a tenant of your own is not a capability anyone in another
// tenant can grant or deny.
export default async function Page() {
  const scope = await Guard.session();

  return (
    <PageScope state={await Guard.load(scope, [...Shell.AUTHENTICATED, ...MESSAGES])}>
      <NewOrganizationScreen />
    </PageScope>
  );
}
