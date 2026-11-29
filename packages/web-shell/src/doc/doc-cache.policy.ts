// The cache headers for the docs. Shared only when the request carried no credential of
// any kind — the response is otherwise someone's, with their session in it.
export class DocCachePolicy {
  private constructor() {}

  public static isShared(request: Headers): boolean {
    return !request.has("cookie") && !request.has("authorization") && !request.has("x-api-key");
  }

  // `/api/doc-nav`: immutable for the version the reader named, and only that version.
  public static navHeaders(request: Headers, current: boolean): Record<string, string> {
    return {
      "cache-control": !current
        ? "no-store"
        : DocCachePolicy.isShared(request)
          ? "public, max-age=31536000, immutable"
          : "private, max-age=300",
      vary: "Cookie, Authorization, X-Api-Key",
    };
  }

  // A public page: a minute fresh, then stale for a day while one request refreshes it.
  // Every header the render reads is named in `Vary`, so a shared cache cannot mix readers.
  public static pageHeaders(cacheable: boolean | undefined): Record<string, string> {
    return cacheable
      ? {
          "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=86400",
          Vary: "Cookie, Accept-Language, Sec-CH-Prefers-Color-Scheme",
        }
      : { "Cache-Control": "private, no-store" };
  }
}
