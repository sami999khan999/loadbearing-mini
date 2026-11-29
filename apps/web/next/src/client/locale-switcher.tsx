"use client";

import { type Locale, Locales, Select, useMessages, useRouter } from "~/import.js";
import { useShell } from "./shell.context.js";

// Lives in the app rather than in `feature` because only the app owns the cookie.
export function LocaleSwitcher() {
  const { t } = useMessages("common");
  const router = useRouter();
  const { appearance } = useShell();
  const current = appearance.current.locale;

  const choose = (locale: Locale): void => {
    if (locale === current) return;

    const snapshot = appearance.current;
    const prefersDark =
      typeof matchMedia === "function" && matchMedia("(prefers-color-scheme:dark)").matches;
    appearance.choose(snapshot.theme, snapshot.preference, prefersDark, snapshot.font, locale);

    // Unlike theme and font, a locale is not a CSS variable: the copy has to be fetched,
    // and the server renders it again from the cookie just written.
    router.refresh();
  };

  return (
    // The endonym, never a translated name: it is what a reader who cannot read the
    // current locale is scanning for.
    <Select
      label={t("locale.label")}
      value={current}
      onValueChange={(next) => choose(next as Locale)}
      options={Locales.ALL.map((locale) => ({ value: locale, label: Locales.label(locale) }))}
    />
  );
}
