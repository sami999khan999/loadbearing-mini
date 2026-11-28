import { PageScope } from "~/client/page-scope.js";
import type { ClientNamespace } from "~/import.js";
import { server } from "~/server/container.js";
import { Guard } from "~/server/guard.js";
import { DocPlatformReader, notFound, type PlatformDocReading } from "~/server/import.js";
import { PublicDocReading } from "./public-doc.queries.js";
import { PublicDocScreen } from "./public-doc.screen.js";

const MESSAGES = ["doc"] as const satisfies readonly ClientNamespace[];

type Props = { params: Promise<{ space: string; path?: string[] }> };

// One page of a platform space. The reader decides whether this visitor may see it; a
// space they may not is the same 404 as one that does not exist.
export default async function Page({ params }: Props) {
  const { space, path: segments = [] } = await params;
  const path = segments.join("/");
  const scope = await Guard.anyone();
  const reader = new DocPlatformReader((await server()).container);

  // The reading goes through the query cache, so the hydration payload can leave its HTML
  // out — the markup already carries it.
  const [state, listed] = await Promise.all([
    Guard.load(scope, MESSAGES, [
      () =>
        scope.queryClient.ensureQueryData(
          PublicDocReading.options(space, path, () =>
            reader.reading(scope.headers, { space, path }),
          ),
        ),
    ]),
    reader.spaces(scope.headers),
  ]);
  const read = scope.queryClient.getQueryData<PlatformDocReading>(
    PublicDocReading.key(space, path),
  );
  if (!read?.reading) notFound();

  return (
    <PageScope state={state}>
      <PublicDocScreen space={space} path={path} spaces={listed.spaces} />
    </PageScope>
  );
}
