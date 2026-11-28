"use client";

import { DocReader } from "~/client/doc-reader.js";
import {
  DocNavTree,
  DocQueries,
  useApiClient,
  useAppQuery,
  useCapabilities,
  useMessages,
  useQueryClient,
} from "~/import.js";

export function DocPageScreen({ space, path }: { space: string; path: string }) {
  const { t } = useMessages("doc");
  const client = useApiClient();
  const queryClient = useQueryClient();
  const capabilities = useCapabilities();
  const reading = useAppQuery(DocQueries.reading(client, space, path));
  const spaces = useAppQuery(DocQueries.spaces(client));

  if (!reading.data) return null;
  const current = reading.data;
  const page = current.page;

  return (
    <DocReader
      reading={current}
      spaces={spaces.data?.items ?? []}
      root="/doc"
      back={{ href: "/dashboard", label: t("doc.back.app") }}
      // The organization's own docs are never fetchable from outside, so no raw link.
      editHref={
        page && capabilities.can("doc.page.write")
          ? `/doc/manage/${current.space.id}/${page.id}`
          : null
      }
      search={(query) =>
        client.docPage
          .search({ query, limit: 10 })
          .then((result) => DocNavTree.hits(result.items, "/doc"))
      }
      loadNav={() =>
        queryClient
          .fetchQuery(DocQueries.nav(client, space, current.space.version))
          .then((tree) => tree.nav)
      }
    />
  );
}
