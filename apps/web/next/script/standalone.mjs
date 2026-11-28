// `output: "standalone"` copies the server and its traced modules, never the static
// assets or `public/` — Next's own docs say to copy them, and a missing copy is a 404 on
// every chunk while the HTML still renders.
import { cpSync, existsSync } from "node:fs";

const app = new URL("../", import.meta.url);
const target = new URL(".next/standalone/apps/web/next/", app);

cpSync(new URL(".next/static/", app), new URL(".next/static/", target), { recursive: true });
if (existsSync(new URL("public/", app))) {
  cpSync(new URL("public/", app), new URL("public/", target), { recursive: true });
}
