import "~/style/app.css";
import { Providers } from "~/client/providers.js";
import { type CSSProperties, FontRegistry, type ReactNode, ThemeRegistry } from "~/import.js";
import { requestScope } from "~/server/request-scope.js";

// The one case the cookie cannot answer: "system" with no client hint. Synchronous and
// in <head>, or the correction lands after first paint.
const SYSTEM_MODE_SCRIPT = `(()=>{try{if(matchMedia("(prefers-color-scheme:dark)").matches){const r=document.documentElement;r.dataset.mode="dark";r.style.colorScheme="dark";}}catch{}})()`;

export const metadata = { title: "Loadbearing" };

// Every page reads the session, so nothing here is static.
export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: ReactNode }) {
  const scope = await requestScope();
  const { theme, mode, preference, font } = scope.appearance;

  // Only when the server guessed, and only upgrading light to dark — so it cannot fight
  // an explicit choice or strand a dark-only theme.
  const correctsMode = preference === "system" && ThemeRegistry.supports(theme, "dark");

  // The font override on the server-rendered element rather than after hydration: a face
  // that swaps in front of the reader reflows the whole page.
  const style = {
    colorScheme: mode,
    "--font-sans": FontRegistry.meta(font).stack,
  } as CSSProperties;

  return (
    // `suppressHydrationWarning` because the script below edits these two attributes
    // before React hydrates. It covers this element only, never its children.
    <html
      lang={scope.appearance.locale}
      data-theme={theme}
      data-mode={mode}
      style={style}
      suppressHydrationWarning
    >
      <head>
        {correctsMode ? <script dangerouslySetInnerHTML={{ __html: SYSTEM_MODE_SCRIPT }} /> : null}
      </head>
      <body>
        <Providers
          session={scope.session}
          appearance={scope.appearance}
          messages={scope.messages.dehydrate()}
        >
          {children}
        </Providers>
      </body>
    </html>
  );
}
