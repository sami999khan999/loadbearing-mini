import { PageScope } from "~/client/page-scope.js";
import { AssistantQueries, type ClientNamespace } from "~/import.js";
import { Guard, Shell } from "~/server/guard.js";
import { AssistantThreadScreen } from "./assistant-thread.screen.js";

const MESSAGES = ["assistant"] as const satisfies readonly ClientNamespace[];

type Props = { params: Promise<{ threadId: string }> };

// Authorship is checked by every procedure this page calls: another person's thread id is
// `NOT_FOUND`, the same as one that never existed.
export default async function Page({ params }: Props) {
  const { threadId } = await params;
  const scope = await Guard.permission("ai.assistant.use");
  const state = await Guard.load(
    scope,
    [...Shell.AUTHENTICATED, ...MESSAGES],
    [() => scope.queryClient.ensureQueryData(AssistantQueries.thread(scope.api, threadId))],
  );

  return (
    <PageScope state={state}>
      <AssistantThreadScreen threadId={threadId} />
    </PageScope>
  );
}
