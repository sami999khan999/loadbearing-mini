"use client";

import {
  AssistantQuestionForm,
  AssistantThreadList,
  AssistantUsagePanel,
  Can,
  useCapabilities,
  useMessages,
  useRouter,
} from "~/import.js";

export function AssistantScreen() {
  const { t } = useMessages("assistant");
  const router = useRouter();
  const capabilities = useCapabilities();
  const open = (threadId: string) => router.push(`/assistant/${threadId}`);

  return (
    <main className="flex flex-col gap-6">
      <header>
        <h1>{t("assistant.title")}</h1>
        <p className="text-fg-muted">{t("assistant.intro")}</p>
      </header>
      {
        // An administrator's meter, beside the questions rather than on its own page: it
        // is one paragraph, and whoever watches the spend also asks.
      }
      <Can permission="ai.usage.read" capabilities={capabilities}>
        <AssistantUsagePanel />
      </Can>
      <AssistantQuestionForm onSent={(sent) => open(sent.threadId)} />
      <section aria-labelledby="assistant-threads">
        <h2 id="assistant-threads">{t("assistant.threads.title")}</h2>
        <AssistantThreadList onOpen={open} />
      </section>
    </main>
  );
}
