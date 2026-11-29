---
title: The import surfaces
description: Why this app has three import.ts files, what each may name, and why React's client API has a surface of its own.
---

# The import surfaces

Every package writes each external import once, in `src/import.ts`. This app has **three**:

| Surface | May name | Read by |
|---|---|---|
| `src/import.ts` | the client-safe workspace packages, `@tanstack/react-query`, `next/link`, `next/navigation`'s hooks, React's types, zod | anything |
| `src/client/import.ts` | React's client API: `useState`, `createContext` and the rest | `src/client/**` and `*.screen.tsx` |
| `src/server/import.ts` | `@loadbearing/web-server`, `next/headers`, `next/server`, `redirect`, `notFound` | `src/server/**`, `page.tsx`, `layout.tsx`, `route.ts` |

**The middle one exists because of the App Router.** A server component may not import a module that
imports `useState` from React — the build fails, naming the hook. `src/import.ts` is read by both halves,
so it cannot carry React's client API, and `ui`, `query` and `feature` split theirs the same way
(`packages/*/src/client/import.ts`).

**`page.tsx` may read `server/import.ts`; a `*.screen.tsx` may not**, beyond an `import type` the compiler
erases. The screen is `"use client"`, so a value edge from it into the server graph is the leak
`check-architecture` §8 greps the bundle for.

## The stylesheet

On no surface: `app/layout.tsx` imports [`src/style/app.css`](../../src/style/app.css) as a side effect,
which is how Next links a stylesheet. It is the same Tailwind entry as the TanStack app's.
