import { PageScope } from "~/client/page-scope.js";
import { type ClientNamespace, DocQueries } from "~/import.js";
import { Guard, Shell } from "~/server/guard.js";
import { DocPageScreen } from "./doc-page.screen.js";

const MESSAGES = ["doc"] as const satisfies readonly ClientNamespace[];

type Props = { params: Promise<{ space: string; path?: string[] }> };

// One page of one space. The path is the page's path under the space; an empty one is the
// space's first page, which is what `/doc/<space>` lands on.
export default async function Page({ params }: Props) {
  const { space, path: segments = [] } = await params;
  const path = segments.join("/");
  const scope = await Guard.permission("doc.page.read");
  // Through the query cache, so the hydration payload can leave the page HTML out.
  const state = await Guard.load(
    scope,
    [...Shell.DOC, ...MESSAGES],
    [
      () => scope.queryClient.ensureQueryData(DocQueries.reading(scope.api, space, path)),
      () => scope.queryClient.ensureQueryData(DocQueries.spaces(scope.api)),
    ],
  );

  return (
    <PageScope state={state}>
      <DocPageScreen space={space} path={path} />
    </PageScope>
  );
}
