"use client";

import { useAuthClient, useOrganizationClient } from "~/client/auth.js";
import { useEffect, useState } from "~/client/import.js";
import { LocaleSwitcher } from "~/client/locale-switcher.js";
import { NavLink } from "~/client/nav-link.js";
import { useSessionRefresh } from "~/client/session-refresh.js";
import { useShell } from "~/client/shell.context.js";
import {
  AppLayout,
  appLayoutClassName,
  Button,
  Can,
  Icon,
  ModuleNav,
  type NavItem,
  NotificationBell,
  OrganizationSwitcher,
  type ReactNode,
  RealtimeProvider,
  type ResolvedMedia,
  ROUTES,
  Sidebar,
  SignOutButton,
  useApiClient,
  useCapabilities,
  useMessages,
  usePathname,
  useRouter,
} from "~/import.js";

export interface AppShellScreenProps {
  readonly nav: readonly NavItem[];
  readonly logo: ResolvedMedia;
  readonly children: ReactNode;
}

export function AppShellScreen({ nav, logo, children }: AppShellScreenProps) {
  const { t } = useMessages("nav");
  const capabilities = useCapabilities();
  const router = useRouter();
  const { session } = useShell();
  const refresh = useSessionRefresh();

  // Here rather than in the root, because a stream opened before there is a session is a
  // request that 401s and then retries forever.
  const api = useApiClient();
  const auth = useAuthClient();
  const organization = useOrganizationClient(auth);

  // Closed by every navigation: a drawer left open would cover the page just asked for.
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => {
    if (pathname) setOpen(false);
  }, [pathname]);

  const link = (to: string, label: string, icon: ReactNode = null) => (
    <NavLink key={to} href={to}>
      {icon}
      {label}
    </NavLink>
  );

  const sidebar = (
    <Sidebar
      label={t("nav.menu")}
      open={open}
      onOpenChange={setOpen}
      closeLabel={t("nav.menuClose")}
      header={
        <>
          {
            // A mask painted with --fg, not an `<img>`: an image's `currentColor` is always
            // black, which drew the logo black in every dark theme.
          }
          <span
            role="img"
            aria-label={logo.alt}
            className="ui-app__logo block bg-fg"
            style={{
              width: logo.width,
              height: logo.height,
              maskImage: `url("${logo.src}")`,
              maskRepeat: "no-repeat",
              maskSize: "contain",
            }}
          />
          <OrganizationSwitcher
            organization={organization}
            // After a switch every cached row belongs to the tenant just left.
            onSwitched={() => refresh("/")}
            onCreate={() => router.push("/organization/new")}
          />
        </>
      }
      footer={
        <>
          <LocaleSwitcher />
          <SignOutButton auth={auth} onSignedOut={() => refresh("/sign-in")} />
        </>
      }
    >
      {
        // The gated half, from `ContentSource.nav()` joined to `MODULE_GATES`. A link
        // hidden here still answers FORBIDDEN if the path is typed by hand.
      }
      <ModuleNav
        items={nav}
        capabilities={capabilities}
        className={appLayoutClassName.nav}
        renderLink={(route, label, icon) => link(route, label, icon)}
      />
      {
        // Ungated on purpose: your own account and security pages need no capability.
      }
      <p className={appLayoutClassName.section}>{t("nav.yourAccount")}</p>
      <nav aria-label={t("nav.account")} className={appLayoutClassName.nav}>
        {link("/settings/account", t("nav.account"))}
        {link("/settings/security", t("nav.security"))}
      </nav>
    </Sidebar>
  );

  const topbar = (
    <>
      <Button
        variant="ghost"
        className="lg:hidden"
        aria-label={t("nav.menuOpen")}
        onClick={() => setOpen(true)}
      >
        <Icon name="menu" size={18} />
      </Button>
      <span className="ml-auto" />
      {
        // An affordance, so `<Can>`: the inbox page and its procedures are the gate.
        <Can permission="notification.inbox.read" capabilities={capabilities}>
          <NotificationBell href={ROUTES.notification.inbox} />
        </Can>
      }
    </>
  );

  return (
    <RealtimeProvider client={api} organizationId={session.user?.activeOrganizationId ?? null}>
      {
        // First in the tab order and visible only while focused: without it a keyboard
        // reader walks the whole sidebar again on every navigation.
      }
      <a className="ui-skip-link" href="#main">
        {t("nav.skip")}
      </a>
      <AppLayout sidebar={sidebar} topbar={topbar}>
        {
          // The landmark the skip link targets. `tabIndex={-1}` so the anchor moves focus
          // rather than only scrolling.
        }
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
      </AppLayout>
    </RealtimeProvider>
  );
}
