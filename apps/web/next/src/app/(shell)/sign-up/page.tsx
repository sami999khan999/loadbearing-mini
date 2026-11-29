import { PageScope } from "~/client/page-scope.js";
import type { ClientNamespace } from "~/import.js";
import { Guard } from "~/server/guard.js";
import { SignUpScreen } from "./sign-up.screen.js";

const MESSAGES = ["auth"] as const satisfies readonly ClientNamespace[];

export default async function Page() {
  const scope = await Guard.anyone();

  return (
    <PageScope state={await Guard.load(scope, MESSAGES)}>
      <SignUpScreen googleEnabled={scope.session.googleEnabled} />
    </PageScope>
  );
}
