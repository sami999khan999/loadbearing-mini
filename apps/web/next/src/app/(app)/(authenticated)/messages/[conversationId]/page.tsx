import { PageScope } from "~/client/page-scope.js";
import { type ClientNamespace, MessagingQueries } from "~/import.js";
import { Guard, Shell } from "~/server/guard.js";
import { ConversationScreen } from "./conversation.screen.js";

const MESSAGES = ["messaging"] as const satisfies readonly ClientNamespace[];

type Props = { params: Promise<{ conversationId: string }> };

// Membership is checked again in every procedure this page calls. The permission gets you
// to the page; it does not get you into the room.
export default async function Page({ params }: Props) {
  const { conversationId } = await params;
  const scope = await Guard.permission("messaging.conversation.read");
  // The conversation beside the copy, because its members carry every name on this page.
  const state = await Guard.load(
    scope,
    [...Shell.AUTHENTICATED, ...MESSAGES],
    [
      () =>
        scope.queryClient.ensureQueryData(MessagingQueries.conversation(scope.api, conversationId)),
    ],
  );

  return (
    <PageScope state={state}>
      <ConversationScreen conversationId={conversationId} />
    </PageScope>
  );
}
