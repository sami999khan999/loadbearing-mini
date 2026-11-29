import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import type { AppearanceSnapshot } from "~/import.js";
import { AppearanceSnapshotReader } from "./import.js";

// The render path for appearance: a cookie the server can read beats a preference only
// the client knows. See packages/web-server/docs/reference/readers.md.
export const fetchAppearance = createServerFn({ method: "GET" }).handler(
  (): AppearanceSnapshot => AppearanceSnapshotReader.read(getRequest().headers),
);
