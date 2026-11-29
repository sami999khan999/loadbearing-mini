"use client";

import {
  Can,
  ModuleSwitchPanel,
  PlatformStatusPanel,
  ReplicaSwitchPanel,
  useCapabilities,
  useMessages,
} from "~/import.js";

export function PlatformStatusScreen() {
  const { t } = useMessages("platform");
  const capabilities = useCapabilities();

  return (
    <main>
      <h1>{t("platform.title")}</h1>
      <p>{t("platform.subtitle")}</p>
      <PlatformStatusPanel />
      <Can permission="platform.replica.manage" capabilities={capabilities}>
        <ReplicaSwitchPanel />
      </Can>
      <Can permission="platform.module.manage" capabilities={capabilities}>
        <ModuleSwitchPanel />
      </Can>
    </main>
  );
}
