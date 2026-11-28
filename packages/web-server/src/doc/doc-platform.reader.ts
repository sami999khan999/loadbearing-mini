import {
  type Container,
  DocCachePolicy,
  type DocReadingDto,
  type DocSearchHitDto,
  type DocSpaceDto,
  z,
} from "../import.js";

export interface PlatformDocReading {
  // Null is "no such page, or not yours": the two are one answer, so a private slug
  // cannot be found by asking for it.
  readonly reading: DocReadingDto | null;
  readonly cacheable: boolean;
}

export interface PlatformDocSpaces {
  readonly spaces: readonly DocSpaceDto[];
  readonly cacheable: boolean;
}

// Per client address, since an anonymous search has no principal to count against. The
// oRPC limit on `docPage.search` covers signed-in callers the same way.
const SEARCH_LIMIT = 60;
const SEARCH_WINDOW_SECONDS = 60;

// The first hop the proxy recorded. Spoofable without one, which costs a caller only
// their own share of the limit.
const clientOf = (headers: Headers): string =>
  headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip") || "direct";

// The platform's docs, signed in or not, placed at the platform organization's node. See
// docs/reference/readers.md.
export class DocPlatformReader {
  // The same `.min(1)` bound the contract gives a slug, restated: this is a URL a browser
  // sent, validated at the door before anything is placed.
  public static readonly readInput = z.object({
    space: z.string().min(1).max(60),
    path: z.string().max(500).default(""),
  });

  // The same bounds as `DocPageContract.search`, restated at the door for the same reason.
  public static readonly searchInput = z.object({
    query: z.string().trim().min(2).max(200),
    limit: z.number().int().positive().max(20).default(10),
  });

  public constructor(private readonly container: Container) {}

  public async reading(
    headers: Headers,
    input: { readonly space: string; readonly path: string },
  ): Promise<PlatformDocReading> {
    const container = this.container;
    const viewer = await container.principals.fromHeaders(headers);
    const platform = await container.platform.organizationId();
    const cacheable = DocCachePolicy.isShared(headers);

    try {
      const reading = await container.placedAt(
        platform,
        () => container.doc.readPlatform.execute(viewer, input),
        { replica: true },
      );
      return { reading, cacheable };
    } catch (error) {
      if (error instanceof Error && error.message === "NOT_FOUND") {
        return { reading: null, cacheable };
      }
      throw error;
    }
  }

  public async spaces(headers: Headers): Promise<PlatformDocSpaces> {
    const container = this.container;
    const viewer = await container.principals.fromHeaders(headers);
    const platform = await container.platform.organizationId();
    const { items } = await container.placedAt(
      platform,
      () => container.doc.listPlatformSpaces.execute(viewer),
      { replica: true },
    );
    return { spaces: items, cacheable: DocCachePolicy.isShared(headers) };
  }

  // Over the spaces this viewer may read and nothing else. Past the limit it answers with
  // nothing, which the palette shows as no results rather than as an error.
  public async search(
    headers: Headers,
    input: { readonly query: string; readonly limit: number },
  ): Promise<readonly DocSearchHitDto[]> {
    const container = this.container;
    const count = await container.rateLimits
      .hit(`doc-search:${clientOf(headers)}`, SEARCH_WINDOW_SECONDS)
      .catch(() => 0);
    if (count > SEARCH_LIMIT) return [];

    const viewer = await container.principals.fromHeaders(headers);
    const platform = await container.platform.organizationId();
    const { items } = await container.placedAt(
      platform,
      () => container.doc.searchPlatform.execute(viewer, input),
      { replica: true },
    );
    return items;
  }
}
