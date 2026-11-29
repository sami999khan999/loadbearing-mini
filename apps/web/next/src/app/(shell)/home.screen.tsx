"use client";

import { Button, EmptyState, Link, useMessages } from "~/import.js";

export function HomeScreen() {
  const { t } = useMessages("nav");

  return (
    <main>
      <EmptyState
        title={t("nav.home.signedOut")}
        action={
          <Link href="/sign-in">
            <Button>{t("nav.home.goToSignIn")}</Button>
          </Link>
        }
      />
    </main>
  );
}
