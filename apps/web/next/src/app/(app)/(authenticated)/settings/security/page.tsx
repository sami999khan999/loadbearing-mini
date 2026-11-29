import { PageScope } from "~/client/page-scope.js";
import type { ClientNamespace } from "~/import.js";
import { Guard, Shell } from "~/server/guard.js";
import { SecurityScreen } from "./security.screen.js";

const MESSAGES = ["account"] as const satisfies readonly ClientNamespace[];

// No permission: managing your own credentials is not a capability anyone can be denied,
// so the session is the whole gate.
export default async function Page() {
  const scope = await Guard.session();

  return (
    <PageScope state={await Guard.load(scope, [...Shell.AUTHENTICATED, ...MESSAGES])}>
      <SecurityScreen
        googleEnabled={scope.session.googleEnabled}
        enrolled={scope.session.user?.twoFactorEnabled === true}
      />
    </PageScope>
  );
}
