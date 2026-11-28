import { PageScope } from "~/client/page-scope.js";
import type { ClientNamespace } from "~/import.js";
import { Guard } from "~/server/guard.js";
import { redirect } from "~/server/import.js";
import { HomeScreen } from "./home.screen.js";

// `nav` for this page's own copy; `common` rides in with the shell.
const MESSAGES = ["nav"] as const satisfies readonly ClientNamespace[];

// The landing page for a visitor with no session. A signed-in one is sent to the
// dashboard, so every post-sign-in, post-switch and post-create navigation to `/` lands.
export default async function Page() {
  const scope = await Guard.anyone();
  if (scope.session.user) redirect("/dashboard");

  return (
    <PageScope state={await Guard.load(scope, MESSAGES)}>
      <HomeScreen />
    </PageScope>
  );
}
