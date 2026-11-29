"use client";

import { OrganizationEntitlementPanel, PlanList, useMessages } from "~/import.js";

export function PlatformEntitlementsScreen() {
  const { t } = useMessages("platform");

  return (
    <main>
      <h1>{t("platform.entitlements.title")}</h1>
      <p>{t("platform.entitlements.description")}</p>
      <PlanList />
      <OrganizationEntitlementPanel />
    </main>
  );
}
