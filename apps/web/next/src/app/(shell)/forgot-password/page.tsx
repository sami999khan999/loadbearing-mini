import { PageScope } from "~/client/page-scope.js";
import type { ClientNamespace } from "~/import.js";
import { Guard } from "~/server/guard.js";
import { ForgotPasswordScreen } from "./forgot-password.screen.js";

const MESSAGES = ["auth"] as const satisfies readonly ClientNamespace[];

export default async function Page() {
  return (
    <PageScope state={await Guard.load(await Guard.anyone(), MESSAGES)}>
      <ForgotPasswordScreen />
    </PageScope>
  );
}
