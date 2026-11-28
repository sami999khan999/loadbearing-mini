"use client";

import { useMemo } from "~/client/import.js";
import {
  ConversationEntity,
  MessageComposer,
  MessageList,
  MessagingQueries,
  PresenceNotice,
  TypingNotice,
  useApiClient,
  useAppQuery,
  useConversationStream,
  useMessages,
  useSession,
} from "~/import.js";

export function ConversationScreen({ conversationId }: { conversationId: string }) {
  const { t } = useMessages("messaging");
  const client = useApiClient();
  const { user } = useSession();

  const conversation = useAppQuery(MessagingQueries.conversation(client, conversationId));

  // The second stream, open only while this page is. It owns the typing map and
  // invalidates this conversation's pages; the user stream keeps the inbox in order.
  const { typing } = useConversationStream(client, conversationId, user?.id);

  // Once per fetch, not per render: `from` parses, and the typing map changes on every
  // keystroke somebody else makes.
  const entity = useMemo(
    () => (conversation.data ? ConversationEntity.from(conversation.data) : null),
    [conversation.data],
  );

  const nameFor = (userId: string) => entity?.nameOf(userId) ?? null;
  const mentionable = (entity?.othersThan(user?.id ?? "") ?? []).map((member) => ({
    userId: member.userId,
    name: member.name,
  }));

  return (
    <main>
      <h1>{entity?.displayTitle(user?.id ?? "") ?? t("messaging.inbox.title")}</h1>
      <PresenceNotice conversationId={conversationId} nameFor={nameFor} selfId={user?.id} />
      <MessageList conversationId={conversationId} nameFor={nameFor} mentionable={mentionable} />
      <TypingNotice typing={typing} nameFor={nameFor} />
      <MessageComposer conversationId={conversationId} mentionable={mentionable} />
    </main>
  );
}
