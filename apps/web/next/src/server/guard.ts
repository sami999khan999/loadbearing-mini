import {
  ArticleHtmlStore,
  type ClientNamespace,
  type DehydratedState,
  dehydrate,
  type MessageSnapshot,
  type PermissionKey,
  RedirectSearch,
  RouteAccess,
} from "~/import.js";
import { notFound, redirect } from "./import.js";
import { type RequestScope, requestScope } from "./request-scope.js";

// What a page hands its client half: the copy it may call `t()` with and the queries it
// prefetched. Both serialise, so a server component can pass them as props.
export interface PageState {
  readonly messages: MessageSnapshot;
  readonly queries: DehydratedState;
}

// The namespaces each layout renders with. A Next layout and its page render side by
// side, so every page below one ensures the layout's set with its own.
export class Shell {
  private constructor() {}

  public static readonly AUTHENTICATED = ["nav"] as const satisfies readonly ClientNamespace[];
  public static readonly PLATFORM = [
    "nav",
    "platform",
  ] as const satisfies readonly ClientNamespace[];
  public static readonly DOC = ["doc", "nav"] as const satisfies readonly ClientNamespace[];
}

// The third of four enforcement surfaces, and still not the real gate. Called by **every**
// page, not only a layout: a layout does not run again on a client navigation.
export class Guard {
  private constructor() {}

  public static async session(): Promise<RequestScope> {
    const scope = await requestScope();
    // The destination travels, or a deep link lands on `/` after the sign-in it triggered.
    if (!scope.session.user) {
      const search = new URLSearchParams({ redirect: scope.path });
      redirect(`${RouteAccess.SIGN_IN}?${search.toString()}`);
    }
    return scope;
  }

  public static async permission(permission: PermissionKey, goalId?: string) {
    const scope = await Guard.session();
    if (!RouteAccess.allows(scope.session.capabilities, permission, goalId)) {
      redirect(RouteAccess.FORBIDDEN);
    }
    return scope;
  }

  // Signed-in or not, for the shell's pages: no redirect, only the request's state.
  public static anyone(): Promise<RequestScope> {
    return requestScope();
  }

  // The sign-in page's `?redirect=`, validated so it cannot become an open redirect.
  public static redirectTarget(search: Record<string, string | string[] | undefined>): string {
    const parsed = RedirectSearch.schema.safeParse({
      redirect: typeof search.redirect === "string" ? search.redirect : undefined,
    });
    return RedirectSearch.target(parsed.success ? parsed.data : {});
  }

  // The loader half of every page: its copy, then its queries, in parallel. A refusal the
  // server would hide renders as not-found, the same rule the TanStack loaders follow.
  public static async load(
    scope: RequestScope,
    namespaces: readonly ClientNamespace[],
    prefetch: readonly (() => Promise<unknown>)[] = [],
  ): Promise<PageState> {
    try {
      await Promise.all([scope.messages.ensure(namespaces), ...prefetch.map((run) => run())]);
    } catch (error) {
      if (RouteAccess.hides(error)) notFound();
      throw error;
    }
    // Less each doc page's HTML, which the markup already carries: see article-html.store.
    const queries = ArticleHtmlStore.strip(dehydrate(scope.queryClient));
    return { messages: scope.messages.dehydrate(), queries };
  }
}
