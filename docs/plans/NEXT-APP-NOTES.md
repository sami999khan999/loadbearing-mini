---
title: Next app — notes for the owner
description: What the Next.js app port left for a person to do or decide in lite, beside the big kit's own list.
---

# Next app — notes for the owner

Lite's Next app is the big kit's, ported on 2026-11-29 with lite's pages only. **The big kit's
`docs/plans/NEXT-APP-NOTES.md` is the main list**: the browser walk, Turbopack, public docs caching on
Next, the editor's back-button guard and the TanStack `?redirect=` 500 all apply here too.

## Lite only

- **A local test account was created** for the HTTP checks: `next-check@loadbearing.test`, a verified
  platform admin made with `seed:dev`, in lite's local database only. Delete it, or set a password
  you know with `ADMIN_EMAIL=next-check@loadbearing.test ADMIN_PASSWORD=… pnpm seed:dev`.
- **Push `dev`** and let CI run. Nothing has been pushed.
