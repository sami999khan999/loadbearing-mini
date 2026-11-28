"use client";

// The client half of the outside surface: React's client API, which a Next server
// component may not import. Isomorphic files never reach it. See docs/opinions/imports.md.

// ── react ────────────────────────────────────────────────────────────────────
export {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
