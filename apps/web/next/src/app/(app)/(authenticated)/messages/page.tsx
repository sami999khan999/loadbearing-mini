import { PageScope } from "~/client/page-scope.js";
import type { ClientNamespace } from "~/import.js";
import { Guard, Shell } from "~/server/guard.js";
import { MessagesScreen } from "./messages.screen.js";

const MESSAGES = ["messaging"] as const satisfies readonly ClientNamespace[];

export default async function Page() {
  const scope = await Guard.permission("messaging.conversation.read");

  return (
    <PageScope state={await Guard.load(scope, [...Shell.AUTHENTICATED, ...MESSAGES])}>
      <MessagesScreen />
    </PageScope>
  );
}
