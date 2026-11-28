import { PageScope } from "~/client/page-scope.js";
import { type ClientNamespace, PLATFORM_ROUTE_PERMISSION } from "~/import.js";
import { Guard, Shell } from "~/server/guard.js";
import { PlatformAccountsScreen } from "./platform-accounts.screen.js";

const MESSAGES = ["platform"] as const satisfies readonly ClientNamespace[];

// Read, not manage: support looks an account up far more often than it locks one. The
// suspend and deny controls render only for `platform.account.manage`.
export default async function Page() {
  const scope = await Guard.permission(PLATFORM_ROUTE_PERMISSION.accounts);

  return (
    <PageScope state={await Guard.load(scope, [...Shell.PLATFORM, ...MESSAGES])}>
      <PlatformAccountsScreen />
    </PageScope>
  );
}
