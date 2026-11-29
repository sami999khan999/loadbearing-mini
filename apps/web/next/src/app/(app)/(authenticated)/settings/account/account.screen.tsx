"use client";

import { useAccountClient, useAuthClient } from "~/client/auth.js";
import {
  ActiveSessionList,
  ChangeEmailForm,
  ChangePasswordForm,
  ProfileForm,
  useMessages,
  useSession,
} from "~/import.js";

export function AccountScreen() {
  const { t } = useMessages("account");
  // The heading is the same word the shell's settings link uses, and `nav` is loaded by
  // the layout above this page rather than declared again here.
  const { t: nav } = useMessages("nav");
  const { user } = useSession();
  const auth = useAuthClient();
  const account = useAccountClient(auth);

  // Unreachable: the page already ran `Guard.session()`. Narrowing rather than `!`, which
  // would crash the day someone moves this file out from under the guard.
  if (!user) return null;

  return (
    <main>
      <h1>{nav("nav.account")}</h1>

      <section>
        <h2>{t("account.profile")}</h2>
        <ProfileForm account={account} currentName={user.name} />
      </section>

      <section>
        <h2>{t("account.changePassword")}</h2>
        <ChangePasswordForm account={account} />
      </section>

      <section>
        <h2>{t("account.changeEmail")}</h2>
        {
          // The server sends the confirmation to the *current* address. This is only
          // where the link lands once the token is spent.
        }
        <ChangeEmailForm account={account} callbackUrl="/settings/account" />
      </section>

      <section>
        <h2>{t("account.sessions")}</h2>
        <ActiveSessionList account={account} />
      </section>
    </main>
  );
}
