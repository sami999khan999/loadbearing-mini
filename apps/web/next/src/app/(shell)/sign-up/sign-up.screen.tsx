"use client";

import { useAuthClient } from "~/client/auth.js";
import { useState } from "~/client/import.js";
import { Link, SignUpForm, SocialSignIn, useMessages, VerifyEmailNotice } from "~/import.js";

export function SignUpScreen({ googleEnabled }: { googleEnabled: boolean }) {
  const { t } = useMessages("auth");
  // The address the notice renders back exists only in the form that is about to be
  // replaced, which is why the state lives here.
  const [registered, setRegistered] = useState<string | null>(null);
  const auth = useAuthClient();

  return (
    <main>
      {registered ? (
        <VerifyEmailNotice auth={auth} email={registered} verifyCallbackUrl="/verify-email" />
      ) : (
        <>
          {
            // Google first: one click against a form with four fields.
          }
          <SocialSignIn
            auth={auth}
            enabled={googleEnabled}
            callbackUrl="/"
            errorCallbackUrl="/sign-in"
          />
          <SignUpForm auth={auth} verifyCallbackUrl="/verify-email" onSuccess={setRegistered} />
          <Link href="/sign-in">{t("auth.haveAccount")}</Link>
        </>
      )}
    </main>
  );
}
