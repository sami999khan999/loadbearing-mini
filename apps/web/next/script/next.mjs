// `next dev` and `next build` with the port `.env` names. Next reads `PORT`, the stack
// names it `WEB_PORT`, and a script is the one place both are true without a second key.
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const bin = createRequire(import.meta.url).resolve("next/dist/bin/next");
const [command = "dev", ...rest] = process.argv.slice(2);
const port = command === "dev" ? ["--port", process.env.WEB_PORT ?? "23000"] : [];

// `--webpack`: Turbopack cannot map the kit's `.js` imports onto `.ts` (next.config.ts).
const args = [bin, command, "--webpack", ...port, ...rest];
const result = spawnSync(process.execPath, args, { stdio: "inherit" });
process.exit(result.status ?? 1);
