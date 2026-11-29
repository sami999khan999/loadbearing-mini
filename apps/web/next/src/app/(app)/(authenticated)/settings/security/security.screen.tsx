"use client";

import { useAccountClient, useAuthClient } from "~/client/auth.js";
import { useState } from "~/client/import.js";
import { LinkedAccountList, TwoFactorPanel, TwoFactorSetup, useMessages } from "~/import.js";

export function SecurityScreen({
  googleEnabled,
  enrolled: initiallyEnrolled,
}: {
  googleEnabled: boolean;
  enrolled: boolean;
}) {
  const { t } = useMessages("account");
  const { t: nav } = useMessages("nav");
  const auth = useAuthClient();
  const account = useAccountClient(auth);

  // From the session snapshot rather than a query: the server already resolved it.
  const [enrolled, setEnrolled] = useState(initiallyEnrolled);

  return (
    <main>
      <h1>{nav("nav.security")}</h1>

      <section>
        <h2>{t("account.twoFactorTitle")}</h2>
        {enrolled ? (
          <TwoFactorPanel account={account} />
        ) : (
          <TwoFactorSetup account={account} onEnabled={() => setEnrolled(true)} />
        )}
      </section>

      <section>
        <h2>{t("account.linkedAccounts")}</h2>
        <LinkedAccountList
          account={account}
          googleEnabled={googleEnabled}
          // Back to this page, so a round trip through Google returns where it started.
          linkCallbackUrl="/settings/security"
        />
      </section>
    </main>
  );
}
