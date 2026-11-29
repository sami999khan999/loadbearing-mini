import { PageScope } from "~/client/page-scope.js";
import type { ClientNamespace } from "~/import.js";
import { server } from "~/server/container.js";
import { Guard } from "~/server/guard.js";
import { DocPlatformReader } from "~/server/import.js";
import { PublicDocHomeScreen } from "./public-doc-home.screen.js";

const MESSAGES = ["doc"] as const satisfies readonly ClientNamespace[];

// The platform's documentation, for anyone: the public spaces, and the granted ones this
// reader has been let into. Needs no session, which is why it is under `(shell)`.
export default async function Page() {
  const scope = await Guard.anyone();
  const reader = new DocPlatformReader((await server()).container);
  const [state, listed] = await Promise.all([
    Guard.load(scope, MESSAGES),
    reader.spaces(scope.headers),
  ]);

  return (
    <PageScope state={state}>
      <PublicDocHomeScreen spaces={listed.spaces} />
    </PageScope>
  );
}
