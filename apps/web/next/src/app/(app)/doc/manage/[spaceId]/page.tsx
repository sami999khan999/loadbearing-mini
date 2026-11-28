import { PageScope } from "~/client/page-scope.js";
import { type ClientNamespace, DocQueries, Identifiers } from "~/import.js";
import { Guard, Shell } from "~/server/guard.js";
import { notFound } from "~/server/import.js";
import { DocSpacePagesScreen } from "./doc-space-pages.screen.js";

const MESSAGES = ["doc"] as const satisfies readonly ClientNamespace[];

type Props = { params: Promise<{ spaceId: string }> };

// One space's pages, drafts included, with the moves that arrange them.
export default async function Page({ params }: Props) {
  const scope = await Guard.permission("doc.page.write");
  // Parsed, not cast: an id typed into the address bar is input like any other.
  const parsed = Identifiers.docSpaceId.safeParse((await params).spaceId);
  if (!parsed.success) notFound();
  const spaceId = parsed.data;
  const state = await Guard.load(
    scope,
    [...Shell.DOC, ...MESSAGES],
    [
      () => scope.queryClient.ensureQueryData(DocQueries.space(scope.api, spaceId)),
      () => scope.queryClient.ensureQueryData(DocQueries.tree(scope.api, spaceId)),
    ],
  );

  return (
    <PageScope state={state}>
      <DocSpacePagesScreen spaceId={spaceId} />
    </PageScope>
  );
}
