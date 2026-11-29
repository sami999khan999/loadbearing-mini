import { PageScope } from "~/client/page-scope.js";
import type { ClientNamespace } from "~/import.js";
import { server } from "~/server/container.js";
import { Guard } from "~/server/guard.js";
import { InvitationPreviewReader } from "~/server/import.js";
import { InvitationScreen } from "./invitation.screen.js";

const MESSAGES = ["organization", "auth"] as const satisfies readonly ClientNamespace[];

type Props = { params: Promise<{ token: string }> };

// Where an invitation link lands. Under `(shell)` because the person holding it may have
// no account yet, and the page has to make sense to them too.
export default async function Page({ params }: Props) {
  const { token } = await params;
  const scope = await Guard.anyone();
  const input = InvitationPreviewReader.input.safeParse({ token });
  const [state, preview] = await Promise.all([
    Guard.load(scope, MESSAGES),
    input.success
      ? new InvitationPreviewReader((await server()).container).read(input.data)
      : Promise.resolve(null),
  ]);

  return (
    <PageScope state={state}>
      <InvitationScreen preview={preview} token={token} />
    </PageScope>
  );
}
