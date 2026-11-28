import { PageScope } from "~/client/page-scope.js";
import type { ReactNode } from "~/import.js";
import { Guard, Shell } from "~/server/guard.js";
import { PlatformNavScreen } from "./platform-nav.screen.js";

// Every platform page under one menu: the platform's own pages, and, inside the platform
// organization, its team, roles and docs. See packages/permissions/docs/reference/platform-scope.md.
export default async function Layout({ children }: { children: ReactNode }) {
  const scope = await Guard.session();

  return (
    <PageScope state={await Guard.load(scope, Shell.PLATFORM)}>
      <PlatformNavScreen />
      {children}
    </PageScope>
  );
}
