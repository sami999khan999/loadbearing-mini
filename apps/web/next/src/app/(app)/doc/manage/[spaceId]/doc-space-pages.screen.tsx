"use client";

import { DocLink } from "~/client/doc-link.js";
import {
  DocPageTreeList,
  DocQueries,
  type DocSpaceId,
  Link,
  readerClassName,
  useApiClient,
  useAppQuery,
  useMessages,
} from "~/import.js";

export function DocSpacePagesScreen({ spaceId }: { spaceId: DocSpaceId }) {
  const { t } = useMessages("doc");
  const client = useApiClient();
  const space = useAppQuery(DocQueries.space(client, spaceId));

  return (
    <main id="main" className={readerClassName.content}>
      <div className="ui-stack flex flex-col gap-3">
        <nav className={readerClassName.actions}>
          <Link href="/doc/manage">{t("doc.manage.title")}</Link>
          {space.data ? <Link href={`/doc/${space.data.slug}`}>{t("doc.space.open")}</Link> : null}
        </nav>
        <header className={readerClassName.header}>
          <h1 className={readerClassName.title}>{space.data?.title}</h1>
          <p className={readerClassName.description}>{t("doc.manage.pages")}</p>
        </header>
        <DocPageTreeList
          spaceId={spaceId}
          editHref={(pageId) => `/doc/manage/${spaceId}/${pageId}`}
          renderLink={DocLink.render}
        />
      </div>
    </main>
  );
}
