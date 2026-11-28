"use client";

import { useAuthClient } from "~/client/auth.js";
import { Callout, Link, ResetPasswordForm, useMessages, useRouter } from "~/import.js";

export function ResetPasswordScreen({ token }: { token: string | null }) {
  const { t } = useMessages("auth");
  const router = useRouter();
  const auth = useAuthClient();

  // No session to refresh: `revokeSessionsOnPasswordReset` is on, so every session is
  // already gone by the time the mutation resolves.
  const complete = () => router.push("/sign-in");

  return (
    <main>
      <h1>{t("auth.resetTitle")}</h1>
      {token ? (
        <ResetPasswordForm auth={auth} token={token} onSuccess={complete} />
      ) : (
        <>
          <Callout tone="danger">{t("auth.resetFailed")}</Callout>
          <Link href="/forgot-password">{t("auth.resetRequest")}</Link>
        </>
      )}
    </main>
  );
}
