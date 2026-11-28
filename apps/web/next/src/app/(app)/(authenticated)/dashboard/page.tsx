import { PageScope } from "~/client/page-scope.js";
import { type ClientNamespace, MemberQueries, RouteAccess, StaticContentSource } from "~/import.js";
import { Guard, Shell } from "~/server/guard.js";
import { DashboardScreen } from "./dashboard.screen.js";

const MESSAGES = ["nav"] as const satisfies readonly ClientNamespace[];

// The count's page: `limit: 1`, because only `total` is read.
const MEMBER_PAGE = { limit: 1, offset: 0 } as const;

// A static page in lite: the big kit makes each card a widget a person can hide, which
// comes back from docs/scale/widgets.md.
export default async function Page() {
  const scope = await Guard.session();
  // The same key the `<Can>` around the count asks, so a member who cannot see it issues
  // no query rather than one the procedure refuses.
  const counted = RouteAccess.allows(scope.session.capabilities, "member.read");
  const [state, nav] = await Promise.all([
    Guard.load(
      scope,
      [...Shell.AUTHENTICATED, ...MESSAGES],
      counted
        ? [() => scope.queryClient.ensureQueryData(MemberQueries.list(scope.api, MEMBER_PAGE))]
        : [],
    ),
    new StaticContentSource().nav(),
  ]);

  return (
    <PageScope state={state}>
      <DashboardScreen nav={nav} />
    </PageScope>
  );
}
