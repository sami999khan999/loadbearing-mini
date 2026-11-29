import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

// The stream process, behind this origin so the session cookie rides along. In production
// the reverse proxy does the same split — see docs/infra/deployment.md.
const realtime = `http://localhost:${process.env.REALTIME_PORT ?? 23001}`;

const config: NextConfig = {
  // A server and its traced modules in `.next/standalone`, which `cluster.mjs` forks.
  output: "standalone",
  // The workspace root, so tracing reaches the packages above this app.
  outputFileTracingRoot: fileURLToPath(new URL("../../../", import.meta.url)),
  poweredByHeader: false,
  // Loaded by Node, never bundled: the server graph holds pools, sockets and native
  // modules, and a bundled copy would be a second container. See docs/reference/env.md.
  serverExternalPackages: [
    "@loadbearing/web-server",
    "@loadbearing/api-server",
    "@loadbearing/composition",
    "@loadbearing/infrastructure",
    "@loadbearing/auth",
    "@loadbearing/application",
  ],
  // Webpack, not Turbopack: every relative import in this kit names `.js` (§ imports), and
  // only webpack maps that onto the `.ts` source. See docs/reference/env.md.
  webpack: (webpack: { resolve: object; module: { rules: unknown[] } }) => {
    webpack.resolve = {
      ...webpack.resolve,
      extensionAlias: { ".js": [".ts", ".tsx", ".js"] },
    };
    // The icon sprite is a URL, as Vite gives `ui` one, not Next's image object: `<use
    // href>` needs the string. Every other image keeps Next's loader.
    const sprite = /packages[\\/]asset[\\/].*\.svg$/;
    for (const rule of webpack.module.rules) {
      if (rule && typeof rule === "object" && "test" in rule && String(rule.test).includes("svg")) {
        Object.assign(rule, { exclude: sprite });
      }
    }
    webpack.module.rules.push({ test: sprite, type: "asset/resource" });
    // BullMQ's optional Valkey client, which this kit never selects and never installs.
    webpack.resolve = {
      ...webpack.resolve,
      alias: { ...(webpack.resolve as { alias?: object }).alias, "@valkey/valkey-glide": false },
    };
    return webpack;
  },
  // Development only: a production deployment's reverse proxy owns `/api/realtime`.
  rewrites: async () =>
    process.env.NODE_ENV === "production"
      ? []
      : [{ source: "/api/realtime/:path*", destination: `${realtime}/api/realtime/:path*` }],
};

export default config;
