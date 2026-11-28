import { PageScope } from "~/client/page-scope.js";
import { type ClientNamespace, PLATFORM_ROUTE_PERMISSION } from "~/import.js";
import { Guard, Shell } from "~/server/guard.js";
import { PlatformSettingsScreen } from "./platform-settings.screen.js";

const MESSAGES = ["platform"] as const satisfies readonly ClientNamespace[];

// The assistant, embedding and Google keys, overriding `.env` at runtime.
export default async function Page() {
  const scope = await Guard.permission(PLATFORM_ROUTE_PERMISSION.settings);

  return (
    <PageScope state={await Guard.load(scope, [...Shell.PLATFORM, ...MESSAGES])}>
      <PlatformSettingsScreen />
    </PageScope>
  );
}
