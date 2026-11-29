import { PageScope } from "~/client/page-scope.js";
import { type ClientNamespace, z } from "~/import.js";
import { Guard } from "~/server/guard.js";
import { ResetPasswordScreen } from "./reset-password.screen.js";

const MESSAGES = ["auth"] as const satisfies readonly ClientNamespace[];

// Optional rather than required: arriving without a token is a real case, and it deserves
// a sentence rather than an error page.
const Search = z.object({ token: z.string().min(1).optional() });

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Page({ searchParams }: Props) {
  const parsed = Search.safeParse(await searchParams);

  return (
    <PageScope state={await Guard.load(await Guard.anyone(), MESSAGES)}>
      <ResetPasswordScreen token={parsed.success ? (parsed.data.token ?? null) : null} />
    </PageScope>
  );
}
