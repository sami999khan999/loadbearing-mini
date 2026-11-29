import { PageScope } from "~/client/page-scope.js";
import { type ClientNamespace, DocQueries } from "~/import.js";
import { Guard, Shell } from "~/server/guard.js";
import { DocHomeScreen } from "./doc-home.screen.js";

const MESSAGES = ["doc"] as const satisfies readonly ClientNamespace[];

// Every space this organization has, as cards. The reader opens one; the space's own first
// page is where it lands.
export default async function Page() {
  const scope = await Guard.permission("doc.page.read");
  const state = await Guard.load(
    scope,
    [...Shell.DOC, ...MESSAGES],
    [() => scope.queryClient.ensureQueryData(DocQueries.spaces(scope.api))],
  );

  return (
    <PageScope state={state}>
      <DocHomeScreen />
    </PageScope>
  );
}
