"use client";

import { PlatformSettingsForm, useMessages } from "~/import.js";

export function PlatformSettingsScreen() {
  const { t } = useMessages("platform");

  return (
    <main>
      <h1>{t("platform.settings.title")}</h1>
      <p>{t("platform.settings.description")}</p>
      <PlatformSettingsForm />
    </main>
  );
}
