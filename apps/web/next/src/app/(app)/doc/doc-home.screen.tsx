"use client";

import { DocLink } from "~/client/doc-link.js";
import {
  DocQueries,
  DocSpaceList,
  Link,
  readerClassName,
  useApiClient,
  useAppQuery,
  useCapabilities,
  useMessages,
} from "~/import.js";

export function DocHomeScreen() {
  const { t } = useMessages("doc");
  const client = useApiClient();
  const spaces = useAppQuery(DocQueries.spaces(client));
  const capabilities = useCapabilities();

  return (
    <main id="main" className={readerClassName.content}>
      <div className="ui-stack flex flex-col gap-3">
        <nav className={readerClassName.actions}>
          <Link href="/dashboard">{t("doc.back.app")}</Link>
          {capabilities.can("doc.page.write") ? (
            <Link href="/doc/manage">{t("doc.home.manage")}</Link>
          ) : null}
        </nav>
        <header className={readerClassName.header}>
          <h1 className={readerClassName.title}>{t("doc.home.title")}</h1>
          <p className={readerClassName.description}>{t("doc.home.description")}</p>
        </header>
        <DocSpaceList spaces={spaces.data?.items ?? []} root="/doc" renderLink={DocLink.render} />
      </div>
    </main>
  );
}
