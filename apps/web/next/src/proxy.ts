import { DocCachePolicy } from "~/import.js";
import { type NextRequest, NextResponse, SecurityHeaderPolicy } from "~/server/import.js";
import { PATH_HEADER } from "~/server/request-scope.js";

// The environment only, never the container: the proxy needs one flag, and building the
// server graph here would be a second set of pools beside the routes'.
let isSecure: Promise<boolean> | undefined;
const secure = (): Promise<boolean> => {
  isSecure ??= import("~/env.js").then(({ Env }) => Env.isSecure);
  return isSecure;
};

// Every request this app answers leaves with the security headers, pages and `/api/*`
// alike. See docs/reference/security-headers.md.
export async function proxy(request: NextRequest): Promise<NextResponse> {
  // A server component is never told its URL, and a guard needs it to send a reader back
  // after sign-in. Set here, on the request, so nothing a browser sends is trusted for it.
  const forwarded = new Headers(request.headers);
  forwarded.set(PATH_HEADER, `${request.nextUrl.pathname}${request.nextUrl.search}`);

  const response = NextResponse.next({ request: { headers: forwarded } });
  for (const [name, value] of SecurityHeaderPolicy.of(await secure())) {
    if (!response.headers.has(name)) response.headers.set(name, value);
  }
  // The public docs, shared by a cache only when the request carried no credential — the
  // same rule as the TanStack routes' `headers`. See docs/reference/security-headers.md.
  if (request.nextUrl.pathname === "/docs" || request.nextUrl.pathname.startsWith("/docs/")) {
    const shared = DocCachePolicy.isShared(request.headers);
    for (const [name, value] of Object.entries(DocCachePolicy.pageHeaders(shared))) {
      response.headers.set(name, value);
    }
  }
  return response;
}

// Not the built assets: they carry no session and are served long-cached by path.
export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
