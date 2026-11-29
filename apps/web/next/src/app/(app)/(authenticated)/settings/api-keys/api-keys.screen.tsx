"use client";

import { ApiKeyList, Can, CreateApiKeyForm, useCapabilities, useMessages } from "~/import.js";

export function ApiKeysScreen() {
  const { t } = useMessages("apikey");
  const capabilities = useCapabilities();

  return (
    <main>
      <h1>{t("apikey.title")}</h1>
      <p>{t("apikey.subtitle")}</p>
      <ApiKeyList />
      {
        // Issuing is a different key from reading: a role that audits keys need not be
        // one that can mint them.
        <Can permission="apikey.manage" capabilities={capabilities}>
          <CreateApiKeyForm />
        </Can>
      }
    </main>
  );
}
