"use client";

import { appLayoutClassName, cn, Link, type ReactNode, usePathname } from "~/import.js";

export interface NavLinkProps {
  readonly href: string;
  readonly children: ReactNode;
  readonly className?: string;
  readonly activeClassName?: string;
  // Active on this path only, not on everything under it — `/settings` is not active on
  // `/settings/roles`.
  readonly exact?: boolean;
}

// `next/link` with the active state TanStack's `activeProps` gives: the class and
// `aria-current`, decided from the path so a screen reader hears where it is.
export function NavLink({
  href,
  children,
  className = appLayoutClassName.link,
  activeClassName = appLayoutClassName.linkActive,
  exact = false,
}: NavLinkProps) {
  const pathname = usePathname();
  const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      className={cn(className, active && activeClassName)}
      aria-current={active ? "page" : undefined}
    >
      {children}
    </Link>
  );
}
