"use client";

import { NotificationList, useMessages } from "~/import.js";

export function NotificationsScreen({ limit }: { limit: number }) {
  const { t } = useMessages("notification");

  return (
    <main>
      <h1>{t("notification.inbox.title")}</h1>
      <NotificationList limit={limit} />
    </main>
  );
}
