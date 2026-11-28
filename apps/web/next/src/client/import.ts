"use client";

// The client half of the outside surface: React's client API, which a server component may
// not import. Read by `client/**` and every `*.screen.tsx`. See docs/reference/import-surfaces.md.

// ── react ────────────────────────────────────────────────────────────────────
export {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from "react";
