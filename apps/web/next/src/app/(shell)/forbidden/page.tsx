"use client";

import { EmptyState, useMessages } from "~/import.js";

// Where `Guard.permission` sends a signed-in user who lacks the capability. The copy is a
// shell key, so this page renders correctly on any route that reached it.
export default function Page() {
  const { t } = useMessages("common");

  return (
    <main>
      <EmptyState icon="user" title={t("error.forbidden")} />
    </main>
  );
}
