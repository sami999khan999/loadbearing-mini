"use client";

import { DocReader } from "~/client/doc-reader.js";
import {
  type DocNavNodeDto,
  DocNavTree,
  type DocSpaceDto,
  useAppQuery,
  useCapabilities,
  useIsPlatformOrganization,
  useMessages,
} from "~/import.js";
import { readPlatformDoc, searchPlatformDocs } from "~/server/doc.fn.js";
import type { PlatformDocReading } from "~/server/import.js";
import { PublicDocReading } from "./public-doc.queries.js";

export function PublicDocScreen({
  space,
  path,
  spaces,
}: {
  space: string;
  path: string;
  spaces: readonly DocSpaceDto[];
}) {
  const { t } = useMessages("doc");
  const read = useAppQuery<PlatformDocReading, Error, PlatformDocReading, readonly unknown[]>(
    PublicDocReading.options(space, path, () => readPlatformDoc(space, path)),
  );
  const capabilities = useCapabilities();
  const platform = useIsPlatformOrganization();
  if (!read.data?.reading) return null;
  const current = read.data.reading;
  const page = current.page;

  // Staff of the platform may jump to the editor; nobody else is shown the way in.
  const editHref =
    page && platform && capabilities.can("doc.page.write")
      ? `/doc/manage/${current.space.id}/${page.id}`
      : null;
  // Only a public, unlinked page can be fetched by an outside tool, so only it offers raw
  // Markdown: the source route reads as nobody, and nobody fails every access link.
  const markdownHref =
    page &&
    current.space.audience === "public" &&
    !DocNavTree.isLinked(current.space.access, current.space.nav, page.id)
      ? `/api/doc/${current.space.slug}/${path.length > 0 ? path : "index"}`
      : null;

  return (
    <DocReader
      reading={current}
      spaces={spaces}
      root="/docs"
      back={{ href: "/", label: t("doc.back.home") }}
      editHref={editHref}
      markdownHref={markdownHref}
      search={(query) => searchPlatformDocs(query).then((items) => DocNavTree.hits(items, "/docs"))}
      // A plain GET with the version in the URL, so a browser and a CDN keep it for good.
      loadNav={() =>
        fetch(`/api/doc-nav/${current.space.slug}?v=${current.space.version}`)
          .then((response) =>
            response.ok ? response.json() : Promise.reject(new Error(String(response.status))),
          )
          .then((tree: { nav: readonly DocNavNodeDto[] }) => tree.nav)
      }
    />
  );
}
