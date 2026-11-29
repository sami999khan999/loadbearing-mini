"use client";

import { NotificationPreferenceForm, PushDeviceForm, useMessages } from "~/import.js";

export function NotificationSettingsScreen() {
  const { t } = useMessages("notification");

  return (
    <main>
      <h1>{t("notification.preference.title")}</h1>
      <NotificationPreferenceForm />
      <PushDeviceForm />
    </main>
  );
}
