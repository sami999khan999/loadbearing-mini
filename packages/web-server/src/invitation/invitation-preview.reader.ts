import { type Container, z } from "../import.js";

// The same three fields `InvitationClaimer.preview` returns, restated so a route depends
// on this package and never on the server graph behind it.
export interface InvitationSnapshot {
  readonly organizationName: string;
  readonly email: string;
  readonly expired: boolean;
}

// No principal, because the person holding the link may have no account yet — the claim
// happens through the auth endpoint. See docs/reference/readers.md.
export class InvitationPreviewReader {
  public static readonly input = z.object({ token: z.string().min(1).max(128) });

  public constructor(private readonly container: Container) {}

  public read(input: { readonly token: string }): Promise<InvitationSnapshot | null> {
    return this.container.invitationClaimer.preview(input.token);
  }
}
