import { PageScope } from "~/client/page-scope.js";
import type { ClientNamespace } from "~/import.js";
import { Guard } from "~/server/guard.js";
import { VerifyEmailScreen } from "./verify-email.screen.js";

const MESSAGES = ["auth"] as const satisfies readonly ClientNamespace[];

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

// Better Auth appends `?error=…` on failure and nothing on success, which is why the
// *absence* of the parameter is what this page reads as verified.
export default async function Page({ searchParams }: Props) {
  const { error } = await searchParams;

  return (
    <PageScope state={await Guard.load(await Guard.anyone(), MESSAGES)}>
      <VerifyEmailScreen failed={typeof error === "string"} />
    </PageScope>
  );
}
