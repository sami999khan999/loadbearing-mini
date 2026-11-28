import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import type { DocSearchHitDto } from "~/import.js";
import { container } from "./container.js";
import { DocPlatformReader, type PlatformDocReading, type PlatformDocSpaces } from "./import.js";

const reader = new DocPlatformReader(container);

// The platform's docs, signed in or not. See packages/web-server/docs/reference/readers.md.
export const fetchPlatformDocReading = createServerFn({ method: "GET" })
  .validator(DocPlatformReader.readInput)
  .handler(({ data }): Promise<PlatformDocReading> => reader.reading(getRequest().headers, data));

export const fetchPlatformDocSpaces = createServerFn({ method: "GET" }).handler(
  (): Promise<PlatformDocSpaces> => reader.spaces(getRequest().headers),
);

export const searchPlatformDocs = createServerFn({ method: "GET" })
  .validator(DocPlatformReader.searchInput)
  .handler(
    ({ data }): Promise<readonly DocSearchHitDto[]> => reader.search(getRequest().headers, data),
  );
export type { PlatformDocReading, PlatformDocSpaces } from "./import.js";
