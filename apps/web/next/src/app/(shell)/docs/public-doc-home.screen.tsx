"use client";

import { DocLink } from "~/client/doc-link.js";
import { type DocSpaceDto, DocSpaceList, Link, readerClassName, useMessages } from "~/import.js";

export function PublicDocHomeScreen({ spaces }: { spaces: readonly DocSpaceDto[] }) {
  const { t } = useMessages("doc");

  return (
    <main id="main" className={readerClassName.content}>
      <div className="ui-stack flex flex-col gap-3">
        <nav className={readerClassName.actions}>
          <Link href="/">{t("doc.back.home")}</Link>
        </nav>
        <header className={readerClassName.header}>
          <h1 className={readerClassName.title}>{t("doc.home.public")}</h1>
        </header>
        <DocSpaceList spaces={spaces} root="/docs" renderLink={DocLink.render} />
      </div>
    </main>
  );
}
