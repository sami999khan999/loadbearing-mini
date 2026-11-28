"use client";

import { useAuthClient, useOrganizationClient } from "~/client/auth.js";
import { useSessionRefresh } from "~/client/session-refresh.js";
import { CreateOrganizationForm, useMessages } from "~/import.js";

export function NewOrganizationScreen() {
  const { t } = useMessages("organization");
  const auth = useAuthClient();
  const organization = useOrganizationClient(auth);
  const refresh = useSessionRefresh();

  return (
    <main>
      <h1>{t("organization.create.title")}</h1>
      {
        // The session now points at the new tenant, so everything cached belongs to the
        // old one — the same unwind a switch does.
        <CreateOrganizationForm organization={organization} onCreated={() => refresh("/")} />
      }
    </main>
  );
}
