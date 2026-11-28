import { describe, expect, it, vi } from "vitest";

// `server-only` throws outside a React server environment, and `next/headers` needs a
// request; neither is what this spec is about.
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: vi.fn() }));

const { Guard } = await import("../../src/server/guard.js");

describe("Guard.redirectTarget", () => {
  it("hands back a rooted path", () => {
    expect(Guard.redirectTarget({ redirect: "/invitation/abc123" })).toBe("/invitation/abc123");
  });

  it("falls back to the home page for anything that leaves the site", () => {
    // Both resolve with a host — a backslash is a path separator too.
    expect(Guard.redirectTarget({ redirect: "//evil.test" })).toBe("/");
    expect(Guard.redirectTarget({ redirect: "/\\evil.test" })).toBe("/");
    expect(Guard.redirectTarget({ redirect: "https://evil.test" })).toBe("/");
  });

  it("ignores a repeated parameter rather than picking one", () => {
    expect(Guard.redirectTarget({ redirect: ["/a", "/b"] })).toBe("/");
  });

  it("defaults to the home page when nothing was asked for", () => {
    expect(Guard.redirectTarget({})).toBe("/");
  });
});
