import { PageScope } from "~/client/page-scope.js";
import { ApiKeyQueries, type ClientNamespace } from "~/import.js";
import { Guard, Shell } from "~/server/guard.js";
import { ApiKeysScreen } from "./api-keys.screen.js";

const MESSAGES = ["apikey"] as const satisfies readonly ClientNamespace[];

// The same page and limit `ApiKeyList` asks for, so its query reads the cache this page
// filled rather than issuing a second request after hydration.
const PAGE = { limit: 25, offset: 0 } as const;

// Behind `apikey.read` — the same key the procedure is gated on and the use-case asserts.
export default async function Page() {
  const scope = await Guard.permission("apikey.read");
  const state = await Guard.load(
    scope,
    [...Shell.AUTHENTICATED, ...MESSAGES],
    [() => scope.queryClient.ensureQueryData(ApiKeyQueries.list(scope.api, PAGE))],
  );

  return (
    <PageScope state={state}>
      <ApiKeysScreen />
    </PageScope>
  );
}
