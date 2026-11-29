import { PageScope } from "~/client/page-scope.js";
import { type ClientNamespace, z } from "~/import.js";
import { Guard, Shell } from "~/server/guard.js";
import { MembersScreen } from "./members.screen.js";

// `role` because the invite form's role picker reads `RoleQueries.list`, and a role name
// arriving with no namespace loaded renders raw.
const MESSAGES = ["member", "role"] as const satisfies readonly ClientNamespace[];

// A uuid or nothing: anything else is dropped rather than sent to the server as a lookup.
const Search = z.object({ member: z.uuid().optional().catch(undefined) });

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

// Behind `member.read`. The invite and revoke affordances are behind `member.invite`.
export default async function Page({ searchParams }: Props) {
  const scope = await Guard.permission("member.read");
  const { member } = Search.parse(await searchParams);

  return (
    <PageScope state={await Guard.load(scope, [...Shell.AUTHENTICATED, ...MESSAGES])}>
      <MembersScreen member={member ?? null} />
    </PageScope>
  );
}
