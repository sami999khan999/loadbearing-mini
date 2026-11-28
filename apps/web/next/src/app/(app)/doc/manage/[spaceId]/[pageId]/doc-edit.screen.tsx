"use client";

import { useState } from "~/client/import.js";
import { useLeaveGuard } from "~/client/leave-guard.js";
import {
  AlertDialog,
  cn,
  DocEditorForm,
  type DocPageDraftDto,
  type DocPageId,
  DocQueries,
  DocRevisionList,
  Link,
  readerClassName,
  useApiClient,
  useAppQuery,
  useMessages,
} from "~/import.js";

export function DocEditScreen({ pageId }: { pageId: DocPageId }) {
  const { t } = useMessages("doc");
  const client = useApiClient();
  const draft = useAppQuery(DocQueries.page(client, pageId));
  // A restore replaces the draft underneath the form, so the form is remounted over it
  // rather than asked to reconcile its own unsaved state with the server's.
  const [generation, setGeneration] = useState(0);
  // Autosave waits two seconds after the last key, so leaving inside them asks first.
  const [dirty, setDirty] = useState(false);
  const leave = useLeaveGuard(dirty);

  if (!draft.data) return null;
  const page: DocPageDraftDto = draft.data;

  return (
    <main id="main" className={cn(readerClassName.content, readerClassName.contentAside)}>
      <div className="ui-stack flex flex-col gap-3">
        <nav className={readerClassName.actions}>
          <Link href={`/doc/manage/${page.spaceId}`}>{t("doc.editor.back")}</Link>
        </nav>
        <header className={readerClassName.header}>
          <h1 className={readerClassName.title}>{t("doc.editor.title")}</h1>
        </header>
        <DocEditorForm key={`${page.id}:${generation}`} draft={page} onDirtyChange={setDirty} />
      </div>
      <aside className={readerClassName.aside}>
        <DocRevisionList
          pageId={page.id}
          draftVersion={page.draftVersion}
          draftMarkdown={page.markdown}
          onRestored={() => setGeneration((value) => value + 1)}
          unsaved={dirty}
        />
      </aside>
      <AlertDialog
        open={leave.blocked}
        onOpenChange={(open) => {
          if (!open) leave.reset();
        }}
        title={t("doc.editor.leaveTitle")}
        description={t("doc.editor.leaveDescription")}
        confirmLabel={t("doc.editor.leave")}
        cancelLabel={t("doc.editor.stay")}
        onConfirm={leave.proceed}
      />
    </main>
  );
}
