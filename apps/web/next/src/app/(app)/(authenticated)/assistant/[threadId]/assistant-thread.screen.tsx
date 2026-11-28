"use client";

import {
  AssistantThreadList,
  AssistantThreadPanel,
  Link,
  useMessages,
  useRouter,
} from "~/import.js";

export function AssistantThreadScreen({ threadId }: { threadId: string }) {
  const { t } = useMessages("assistant");
  const router = useRouter();

  return (
    <main className="grid gap-6 md:grid-cols-[16rem_1fr]">
      <aside className="flex flex-col gap-3">
        <Link href="/assistant" className="underline">
          {t("assistant.threads.new")}
        </Link>
        <AssistantThreadList
          activeThreadId={threadId}
          onOpen={(next) => router.push(`/assistant/${next}`)}
        />
      </aside>
      <AssistantThreadPanel
        threadId={threadId}
        // The in-app reader, under the session, where the source's access was checked.
        sourceHref={(path) => `/doc/${path}`}
        onDeleted={() => router.push("/assistant")}
      />
    </main>
  );
}
