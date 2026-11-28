import { PageScope } from "~/client/page-scope.js";
import type { ClientNamespace } from "~/import.js";
import { Guard, Shell } from "~/server/guard.js";
import { AccountScreen } from "./account.screen.js";

const MESSAGES = ["account"] as const satisfies readonly ClientNamespace[];

// Session-gated only, like `/settings/security` and for the same reason.
export default async function Page() {
  const scope = await Guard.session();

  return (
    <PageScope state={await Guard.load(scope, [...Shell.AUTHENTICATED, ...MESSAGES])}>
      <AccountScreen />
    </PageScope>
  );
}
