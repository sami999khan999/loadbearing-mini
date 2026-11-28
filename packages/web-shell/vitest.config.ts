import { defineConfig } from "vitest/config";

export default defineConfig({
  // Resolve workspace siblings to their `src/`, the same condition
  // the web apps' Vite configs set. Without it a spec runs against a sibling's
  // stale `dist/` and a green suite proves nothing about the code you just edited.
  resolve: { conditions: ["development"] },
  test: { include: ["tests/**/*.spec.ts"] },
});
