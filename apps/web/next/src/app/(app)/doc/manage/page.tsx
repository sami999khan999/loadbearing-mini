import { PageScope } from "~/client/page-scope.js";
import { type ClientNamespace, DocQueries } from "~/import.js";
import { Guard, Shell } from "~/server/guard.js";
import { DocManageScreen } from "./doc-manage.screen.js";

const MESSAGES = ["doc"] as const satisfies readonly ClientNamespace[];

// The spaces, each with its settings and a way into its pages. A writer sees the list;
// only `doc.space.manage` sees the forms, and the server refuses either way.
export default async function Page() {
  const scope = await Guard.permission("doc.page.write");
  const state = await Guard.load(
    scope,
    [...Shell.DOC, ...MESSAGES],
    [() => scope.queryClient.ensureQueryData(DocQueries.spaces(scope.api))],
  );

  return (
    <PageScope state={state}>
      <DocManageScreen />
    </PageScope>
  );
}
