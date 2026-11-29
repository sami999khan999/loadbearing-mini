import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import type { SessionSnapshot } from "~/import.js";
import { container } from "./container.js";
import { SessionSnapshotReader } from "./import.js";

const reader = new SessionSnapshotReader(container);

// Resolves who is asking and what they may do, and decides nothing. See
// packages/web-server/docs/reference/readers.md.
export const fetchSession = createServerFn({ method: "GET" }).handler(
  (): Promise<SessionSnapshot> => reader.read(getRequest().headers),
);
