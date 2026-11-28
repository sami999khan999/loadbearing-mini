import { createServerFn } from "@tanstack/react-start";
import { container } from "./container.js";
import { InvitationPreviewReader, type InvitationSnapshot } from "./import.js";

const reader = new InvitationPreviewReader(container);

// No principal: the person holding the link may have no account yet. See
// packages/web-server/docs/reference/readers.md.
export const fetchInvitation = createServerFn({ method: "GET" })
  .validator(InvitationPreviewReader.input)
  .handler(({ data }): Promise<InvitationSnapshot | null> => reader.read(data));
