"use client";

import { Can, DocumentSearch, IndexDocumentForm, useCapabilities, useMessages } from "~/import.js";

export function DocumentsScreen() {
  const { t } = useMessages("document");
  const capabilities = useCapabilities();

  return (
    <main>
      <h1>{t("document.title")}</h1>
      <p>{t("document.subtitle")}</p>
      {
        // Indexing is a separate key, so the form is gated separately from the page.
        <Can permission="ai.embedding.write" capabilities={capabilities}>
          <IndexDocumentForm />
        </Can>
      }
      <DocumentSearch />
    </main>
  );
}
