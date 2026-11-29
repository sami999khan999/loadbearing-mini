"use client";

import {
  AccountPanel,
  Can,
  DeleteTenantPanel,
  TenantExportPanel,
  useCapabilities,
  useMessages,
} from "~/import.js";

export function PlatformAccountsScreen() {
  const { t } = useMessages("platform");
  const capabilities = useCapabilities();

  return (
    <main>
      <h1>{t("platform.accounts.title")}</h1>
      <p>{t("platform.accounts.description")}</p>
      <AccountPanel />
      {
        // Here since lite dropped the storage page. One confirmation form that asks for the
        // slug to be typed back, in one place that can get it wrong.
        <Can permission="platform.tenant.manage" capabilities={capabilities}>
          <TenantExportPanel />
          <DeleteTenantPanel />
        </Can>
      }
    </main>
  );
}
