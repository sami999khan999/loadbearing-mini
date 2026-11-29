"use client";

import { FlagList, useMessages } from "~/import.js";

export function PlatformFlagsScreen() {
  const { t } = useMessages("platform");

  return (
    <main>
      <h1>{t("platform.flags.title")}</h1>
      <FlagList />
    </main>
  );
}
