import { PageScope } from "~/client/page-scope.js";
import type { ClientNamespace } from "~/import.js";
import { Guard, Shell } from "~/server/guard.js";
import { DocumentsScreen } from "./documents.screen.js";

const MESSAGES = ["document"] as const satisfies readonly ClientNamespace[];

// Behind `ai.embedding.read` — the key `document.search` is gated on. Nothing to prefetch:
// both halves of this page are mutations, and a search has to be asked for.
export default async function Page() {
  const scope = await Guard.permission("ai.embedding.read");

  return (
    <PageScope state={await Guard.load(scope, [...Shell.AUTHENTICATED, ...MESSAGES])}>
      <DocumentsScreen />
    </PageScope>
  );
}
