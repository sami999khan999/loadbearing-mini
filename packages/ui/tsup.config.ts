import { defineConfig } from "tsup";

// Unbundled, one output file per source file, so each file's own `"use client"` survives:
// a Next server component can then call a query factory while a hook stays client-only.
export default defineConfig({
  entry: ["src/**/*.ts", "src/**/*.tsx"],
  bundle: false,
  format: ["esm"],
  dts: { entry: "src/index.ts" },
  sourcemap: true,
  clean: true,
  target: "es2024",
});
