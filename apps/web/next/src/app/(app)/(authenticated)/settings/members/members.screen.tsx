"use client";

import {
  Can,
  InvitationList,
  InviteMemberForm,
  MemberAccessPanel,
  MemberList,
  useCapabilities,
  useMessages,
  usePathname,
  useRouter,
} from "~/import.js";

export function MembersScreen({ member }: { member: string | null }) {
  const { t } = useMessages("member");
  const capabilities = useCapabilities();
  const router = useRouter();
  const pathname = usePathname();
  // In the URL, so the panel survives a reload and a link to one member's access works.
  const open = (userId: string | undefined) =>
    router.replace(userId ? `${pathname}?${new URLSearchParams({ member: userId })}` : pathname, {
      scroll: false,
    });

  return (
    <main>
      <h1>{t("member.title")}</h1>
      <p>{t("member.subtitle")}</p>
      <MemberList onOpenAccess={open} />
      {member ? <MemberAccessPanel userId={member} onClose={() => open(undefined)} /> : null}

      <h2>{t("member.invitation.title")}</h2>
      <InvitationList />

      <Can permission="member.invite" capabilities={capabilities}>
        <h2>{t("member.invite.title")}</h2>
        <InviteMemberForm />
      </Can>
    </main>
  );
}
