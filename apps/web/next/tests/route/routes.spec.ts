import { readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { GATES, ROUTES } from "@loadbearing/permissions";
import { describe, expect, it } from "vitest";

const APP_DIR = join(import.meta.dirname, "../../src/app");

// `app/(app)/(authenticated)/settings/roles/page.tsx` → `/settings/roles`. Route groups
// organise files and contribute nothing to the URL; a dynamic segment keeps its stem.
function urlOf(file: string): string {
  const segments = relative(APP_DIR, file)
    .split(/[\\/]/)
    .slice(0, -1)
    .filter((segment) => !/^\(.*\)$/.test(segment));
  return `/${segments.join("/")}`;
}

function pages(dir: string): readonly string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...pages(full));
    else if (entry === "page.tsx") out.push(full);
  }
  return out;
}

const DECLARED = new Set<string>(Object.values(ROUTES).flatMap((group) => Object.values(group)));

// Parameterised, so the folder is a pattern and the table holds its stem.
const PARAM = /\/\[/;
// Design and QA surfaces. The page calls `notFound()` outside development, nothing links
// to it, so nothing declares it.
const DEV = new Set(["/kitchen-sink"]);

describe("every page matches a declared destination", () => {
  it("declares every page in ROUTES", () => {
    const undeclared = pages(APP_DIR)
      .map(urlOf)
      .filter((url) => !DEV.has(url))
      .filter((url) => !DECLARED.has(PARAM.test(url) ? url.replace(/\/\[.*$/, "") : url));

    // A page whose path no fragment declares is one a link cannot be typed against, and a
    // gate pointing at it would compile only by widening `AppRoute` to `string`.
    expect(undeclared).toEqual([]);
  });

  it("has a page for every path a module gate points at", () => {
    const built = new Set(pages(APP_DIR).map(urlOf));
    const missing = Object.values(GATES)
      .map((gate) => gate.route)
      .filter((route) => !built.has(route));

    // A gate that renders a nav link to a path with no page leads a permission someone
    // holds to a 404 rather than to the feature.
    expect(missing).toEqual([]);
  });
});
