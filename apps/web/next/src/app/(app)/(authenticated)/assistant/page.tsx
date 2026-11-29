import { PageScope } from "~/client/page-scope.js";
import { AssistantQueries, type ClientNamespace, RouteAccess } from "~/import.js";
import { Guard, Shell } from "~/server/guard.js";
import { AssistantScreen } from "./assistant.screen.js";

const MESSAGES = ["assistant"] as const satisfies readonly ClientNamespace[];

// Every source an answer is given is checked in the worker as the asker, so the permission
// gets you to the page and decides nothing about what the answers may draw on.
export default async function Page() {
  const scope = await Guard.permission("ai.assistant.use");
  // The meter only for whoever may read it: prefetching a refused read throws the page away.
  const meter = RouteAccess.allows(scope.session.capabilities, "ai.usage.read");
  const state = await Guard.load(
    scope,
    [...Shell.AUTHENTICATED, ...MESSAGES],
    meter ? [() => scope.queryClient.ensureQueryData(AssistantQueries.usage(scope.api))] : [],
  );

  return (
    <PageScope state={state}>
      <AssistantScreen />
    </PageScope>
  );
}
