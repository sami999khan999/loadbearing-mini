import { describe, expect, it } from "vitest";
import { DocCachePolicy } from "../../src/doc/doc-cache.policy.js";

describe("DocCachePolicy.navHeaders", () => {
  it("shares the current version with an anonymous reader", () => {
    const out = DocCachePolicy.navHeaders(new Headers(), true);
    expect(out["cache-control"]).toBe("public, max-age=31536000, immutable");
  });

  it.each(["cookie", "authorization", "x-api-key"])("keeps a %s request private", (name) => {
    const out = DocCachePolicy.navHeaders(new Headers({ [name]: "x" }), true);
    expect(out["cache-control"]).toBe("private, max-age=300");
  });

  it("never stores a version the reader did not name", () => {
    expect(DocCachePolicy.navHeaders(new Headers(), false)["cache-control"]).toBe("no-store");
  });

  it("varies on every credential header", () => {
    expect(DocCachePolicy.navHeaders(new Headers(), true).vary).toBe(
      "Cookie, Authorization, X-Api-Key",
    );
  });
});
