import { PageScope } from "~/client/page-scope.js";
import { type ClientNamespace, DocQueries, Identifiers } from "~/import.js";
import { Guard, Shell } from "~/server/guard.js";
import { notFound } from "~/server/import.js";
import { DocEditScreen } from "./doc-edit.screen.js";

const MESSAGES = ["doc"] as const satisfies readonly ClientNamespace[];

type Props = { params: Promise<{ spaceId: string; pageId: string }> };

// One page's editor beside its history. The draft is read fresh every time: two authors in
// one page is the case the version lock exists for.
export default async function Page({ params }: Props) {
  const scope = await Guard.permission("doc.page.write");
  const raw = await params;
  const space = Identifiers.docSpaceId.safeParse(raw.spaceId);
  const page = Identifiers.docPageId.safeParse(raw.pageId);
  if (!space.success || !page.success) notFound();
  const pageId = page.data;
  const state = await Guard.load(
    scope,
    [...Shell.DOC, ...MESSAGES],
    [() => scope.queryClient.ensureQueryData(DocQueries.page(scope.api, pageId))],
  );

  return (
    <PageScope state={state}>
      <DocEditScreen pageId={pageId} />
    </PageScope>
  );
}
