"use client";

import { Link, type LinkAttributes, type ReactNode, useRouter } from "~/import.js";
import { useEffect } from "./import.js";

// The doc components hand back plain hrefs, since `feature` has no router. A manage link
// is a `next/link`; a reader link is a plain anchor that `useDocLinkNavigation` routes.
export class DocLink {
  private constructor() {}

  // An arrow, so it can be handed over as `renderLink={DocLink.render}` with no `this`.
  public static readonly render = (
    href: string,
    content: ReactNode,
    attributes: LinkAttributes,
  ): ReactNode => {
    const props = {
      ...(attributes.className ? { className: attributes.className } : {}),
      ...(attributes["aria-current"] ? { "aria-current": attributes["aria-current"] } : {}),
    };

    // An author's link out of the docs. `noreferrer`, since the page it leaves may be private.
    if (/^https?:\/\//.test(href)) {
      return (
        <a href={href} target="_blank" rel="noreferrer" {...props}>
          {content}
        </a>
      );
    }

    const [root, first] = (href.split("#")[0] ?? "").split("/").filter(Boolean);
    if (root === "doc" && first === "manage") {
      return (
        <Link href={href} {...props}>
          {content}
        </Link>
      );
    }
    // A sidebar holds hundreds of these, and a `<Link>` per anchor is its own prefetch
    // observer: one document listener routes them all.
    if ((root === "doc" || root === "docs") && first) {
      return (
        <a href={href} data-doc-link="" {...props}>
          {content}
        </a>
      );
    }

    // Anything else is a plain anchor: correct, only not client-routed.
    return (
      <a href={href} {...props}>
        {content}
      </a>
    );
  };
}

// One listener for every reader anchor: a plain left click navigates in the app, and a
// pointer or focus on one prefetches it. Modified clicks stay native.
export function useDocLinkNavigation(): void {
  const router = useRouter();

  useEffect(() => {
    const anchorOf = (event: Event): HTMLAnchorElement | null =>
      event.target instanceof Element
        ? event.target.closest<HTMLAnchorElement>("a[data-doc-link]")
        : null;
    const prefetched = new Set<string>();

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const href = anchorOf(event)?.getAttribute("href");
      if (!href) return;
      event.preventDefault();
      router.push(href);
    };
    const onIntent = (event: Event) => {
      const href = anchorOf(event)?.getAttribute("href");
      if (!href || prefetched.has(href)) return;
      prefetched.add(href);
      router.prefetch(href.split("#")[0] ?? href);
    };

    document.addEventListener("click", onClick);
    document.addEventListener("pointerover", onIntent);
    document.addEventListener("focusin", onIntent);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("pointerover", onIntent);
      document.removeEventListener("focusin", onIntent);
    };
  }, [router]);
}
