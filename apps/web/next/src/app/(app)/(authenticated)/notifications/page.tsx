import { PageScope } from "~/client/page-scope.js";
import { type ClientNamespace, NotificationQueries } from "~/import.js";
import { Guard, Shell } from "~/server/guard.js";
import { NotificationsScreen } from "./notifications.screen.js";

const MESSAGES = ["notification"] as const satisfies readonly ClientNamespace[];

// Shared by both halves: a default kept only in `NotificationList` would prefetch a query
// key nothing reads. `unreadOnly` is only the filter's start state.
const PAGE = { limit: 25, unreadOnly: false } as const;

// The same key `notification.list` is gated on, so hiding the nav entry and refusing the
// call are one decision.
export default async function Page() {
  const scope = await Guard.permission("notification.inbox.read");
  const state = await Guard.load(
    scope,
    [...Shell.AUTHENTICATED, ...MESSAGES],
    [() => scope.queryClient.ensureInfiniteQueryData(NotificationQueries.list(scope.api, PAGE))],
  );

  return (
    <PageScope state={state}>
      <NotificationsScreen limit={PAGE.limit} />
    </PageScope>
  );
}
