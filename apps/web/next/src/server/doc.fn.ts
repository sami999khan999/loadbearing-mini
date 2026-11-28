"use server";

import type { DocSearchHitDto } from "~/import.js";
import { server } from "./container.js";
import { DocPlatformReader, headers, type PlatformDocReading } from "./import.js";

// The platform's docs, as Next server functions: the counterpart of the TanStack app's
// `doc.fn.ts`. Each reads the request's own headers, so a granted space stays the reader's.

const read = async (): Promise<{ reader: DocPlatformReader; headers: Headers }> => {
  const [{ container }, incoming] = await Promise.all([server(), headers()]);
  return { reader: new DocPlatformReader(container), headers: new Headers(incoming) };
};

export async function readPlatformDoc(space: string, path: string): Promise<PlatformDocReading> {
  const input = DocPlatformReader.readInput.parse({ space, path });
  const { reader, headers: request } = await read();
  return reader.reading(request, input);
}

export async function searchPlatformDocs(query: string): Promise<readonly DocSearchHitDto[]> {
  const input = DocPlatformReader.searchInput.safeParse({ query, limit: 10 });
  if (!input.success) return [];
  const { reader, headers: request } = await read();
  return reader.search(request, input.data);
}
