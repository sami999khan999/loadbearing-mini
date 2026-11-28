import { PageScope } from "~/client/page-scope.js";
import type { ClientNamespace } from "~/import.js";
import { Guard } from "~/server/guard.js";
import { SignInScreen } from "./sign-in.screen.js";

const MESSAGES = ["auth"] as const satisfies readonly ClientNamespace[];

type Search = { searchParams: Promise<Record<string, string | string[] | undefined>> };

// `?redirect=/invitation/<token>` is how the landing page gets someone back to the accept
// button. Validated to a rooted path — see `RedirectSearch`.
export default async function Page({ searchParams }: Search) {
  const scope = await Guard.anyone();
  const target = Guard.redirectTarget(await searchParams);

  return (
    <PageScope state={await Guard.load(scope, MESSAGES)}>
      <SignInScreen target={target} googleEnabled={scope.session.googleEnabled} />
    </PageScope>
  );
}
