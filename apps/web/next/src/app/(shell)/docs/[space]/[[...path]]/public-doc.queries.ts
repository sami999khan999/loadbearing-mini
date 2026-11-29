import type { PlatformDocReading } from "~/server/import.js";

// The `["docs", "read", …]` shape `ArticleHtmlStore` strips, beside `/doc`'s `["doc", …]`.
// One definition for both halves: the server fills it, the client reads and refreshes it.
export class PublicDocReading {
  private constructor() {}

  public static key(space: string, path: string) {
    return ["docs", "read", space, path] as const;
  }

  public static options(space: string, path: string, load: () => Promise<PlatformDocReading>) {
    return { queryKey: PublicDocReading.key(space, path), queryFn: load, staleTime: 30_000 };
  }
}
