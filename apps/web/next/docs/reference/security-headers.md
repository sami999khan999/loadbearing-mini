---
title: Security headers
description: Where this app sets the security headers, and what else the proxy does on every request.
---

# Security headers

`src/proxy.ts` — Next 16's name for middleware — sets
[`SecurityHeaderPolicy`](../../../../../packages/web-server/src/security-header/security-header.policy.ts)'s
headers on every response, pages and `/api/*` alike, keeping any header a handler already chose.
The policy is the TanStack app's, so the two apps answer with the same headers.

**It also records the path** on the request (`x-loadbearing-path`) for the guard's sign-in redirect,
overwriting whatever a browser sent under that name: a server component is never told its URL.

**No `script-src`**, as in the TanStack app: Next inlines its hydration payload, and a policy without a
nonce for it would blank every page.
