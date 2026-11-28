"use client";

import { useAuthClient, useOrganizationClient } from "~/client/auth.js";
import { useSessionRefresh } from "~/client/session-refresh.js";
import { InvitationAccept, useMessages, useRouter } from "~/import.js";
import type { InvitationSnapshot } from "~/server/import.js";

export function InvitationScreen({
  preview,
  token,
}: {
  preview: InvitationSnapshot | null;
  token: string;
}) {
  const { t } = useMessages("organization");
  const router = useRouter();
  const auth = useAuthClient();
  const organization = useOrganizationClient(auth);
  const refresh = useSessionRefresh();

  return (
    <main>
      <h1>{t("organization.invitation.title")}</h1>
      <InvitationAccept
        preview={preview}
        token={token}
        organization={organization}
        // The session now points at a tenant this tab has never loaded, so nothing cached
        // is trustworthy — the same unwind a switch does.
        onAccepted={() => refresh("/")}
        // Back here once signed in, so the accept button is one click away.
        onSignIn={() =>
          router.push(`/sign-in?${new URLSearchParams({ redirect: `/invitation/${token}` })}`)
        }
        // A new account needs no redirect: its first sign-in claims the invitation by
        // verified address.
        onSignUp={() => router.push("/sign-up")}
      />
    </main>
  );
}
