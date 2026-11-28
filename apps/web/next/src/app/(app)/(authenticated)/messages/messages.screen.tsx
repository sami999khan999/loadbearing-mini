"use client";

import {
  Can,
  ConversationCreateForm,
  ConversationList,
  useCapabilities,
  useMessages,
  useRouter,
} from "~/import.js";

export function MessagesScreen() {
  const { t } = useMessages("messaging");
  const router = useRouter();
  const capabilities = useCapabilities();
  const open = (conversationId: string) => router.push(`/messages/${conversationId}`);

  return (
    <main>
      <h1>{t("messaging.inbox.title")}</h1>
      <ConversationList onOpen={open} />
      {
        // Both keys: the people to pick come from the member list.
      }
      <Can permission="messaging.conversation.create" capabilities={capabilities}>
        <Can permission="member.read" capabilities={capabilities}>
          <ConversationCreateForm onCreated={open} />
        </Can>
      </Can>
    </main>
  );
}
