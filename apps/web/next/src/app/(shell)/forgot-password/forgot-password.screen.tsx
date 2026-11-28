"use client";

import { useAuthClient } from "~/client/auth.js";
import { ForgotPasswordForm, Link, useMessages } from "~/import.js";

export function ForgotPasswordScreen() {
  const { t } = useMessages("auth");
  const auth = useAuthClient();

  return (
    <main>
      {
        // Where Better Auth redirects once it has spent the emailed token, carrying a
        // fresh one on the query string.
      }
      <ForgotPasswordForm auth={auth} resetUrl="/reset-password" />
      <Link href="/sign-in">{t("auth.signIn")}</Link>
    </main>
  );
}
