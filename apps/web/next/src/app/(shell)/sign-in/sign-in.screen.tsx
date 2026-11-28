"use client";

import { useAuthClient } from "~/client/auth.js";
import { useState } from "~/client/import.js";
import { LocaleSwitcher } from "~/client/locale-switcher.js";
import { useCompleteSignIn } from "~/client/session-refresh.js";
import { Link, SignInForm, SocialSignIn, TwoFactorForm, useMessages } from "~/import.js";

export function SignInScreen({
  target,
  googleEnabled,
}: {
  target: string;
  googleEnabled: boolean;
}) {
  const { t } = useMessages("auth");
  // Which leg of the flow is on screen. The state lives here because neither form owns
  // the transition between them.
  const [needsTwoFactor, setNeedsTwoFactor] = useState(false);
  const auth = useAuthClient();
  const completeSignIn = useCompleteSignIn();

  // The cookie exists now and nothing else knows, so the tree is rendered again.
  const complete = () => completeSignIn(target);

  return (
    <main>
      {
        // The one signed-out page that needs it: a reader who cannot read this form is
        // not going to find a switcher behind it.
      }
      <LocaleSwitcher />
      {needsTwoFactor ? (
        <TwoFactorForm auth={auth} onSuccess={complete} />
      ) : (
        <>
          {
            // `googleEnabled` rides the session snapshot because `Env` is server-only,
            // and a button leading to an unconfigured provider is worse than no button.
          }
          <SocialSignIn
            auth={auth}
            enabled={googleEnabled}
            callbackUrl={target}
            errorCallbackUrl="/sign-in"
          />
          <SignInForm
            auth={auth}
            onSuccess={complete}
            onNeedsTwoFactor={() => setNeedsTwoFactor(true)}
          />
          <nav>
            <Link href="/forgot-password">{t("auth.forgotPassword")}</Link>
            <Link href="/sign-up">{t("auth.noAccount")}</Link>
          </nav>
        </>
      )}
    </main>
  );
}
