import { PageScope } from "~/client/page-scope.js";
import type { ClientNamespace } from "~/import.js";
import { Guard, Shell } from "~/server/guard.js";
import { NotificationSettingsScreen } from "./notification-settings.screen.js";

const MESSAGES = ["notification"] as const satisfies readonly ClientNamespace[];

// Gated on the read key rather than the update one: somebody who may see their inbox may
// see how it reaches them, and the form's own buttons are what the update key gates.
export default async function Page() {
  const scope = await Guard.permission("notification.inbox.read");

  return (
    <PageScope state={await Guard.load(scope, [...Shell.AUTHENTICATED, ...MESSAGES])}>
      <NotificationSettingsScreen />
    </PageScope>
  );
}
