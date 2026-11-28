import { PageScope } from "~/client/page-scope.js";
import type { ReactNode } from "~/import.js";
import { Guard, Shell } from "~/server/guard.js";

// The organization's own docs, outside `(authenticated)` on purpose: a docs reader is its
// own full-height screen, and the app header above it would push the sidebar off the fold.
export default async function Layout({ children }: { children: ReactNode }) {
  const scope = await Guard.session();
  return <PageScope state={await Guard.load(scope, Shell.DOC)}>{children}</PageScope>;
}
