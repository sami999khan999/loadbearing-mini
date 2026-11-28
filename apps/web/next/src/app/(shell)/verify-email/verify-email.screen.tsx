"use client";

import { Callout, Link, useMessages } from "~/import.js";

// The token is already spent by the time this renders, which is why the page holds no
// client and makes no request.
export function VerifyEmailScreen({ failed }: { failed: boolean }) {
  const { t } = useMessages("auth");

  return (
    <main>
      {failed ? (
        <Callout tone="danger">{t("auth.verifyEmailFailed")}</Callout>
      ) : (
        <Callout tone="success">{t("auth.verifyEmailDone")}</Callout>
      )}
      {
        // `autoSignInAfterVerification` is off, so verification issues no session and
        // this link is the whole next step.
      }
      <Link href="/sign-in">{t("auth.signIn")}</Link>
    </main>
  );
}
