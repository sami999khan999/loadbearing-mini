import type { CorsPolicy } from "../cors/index.js";
import {
  appRouter,
  type Container,
  DocCachePolicy,
  type DocNavNodeDto,
  Identifiers,
  RPCHandler,
  z,
} from "../import.js";

const notFound = (): Response => new Response("Not found", { status: 404 });
const isNotFound = (error: unknown): boolean =>
  error instanceof Error && error.message === "NOT_FOUND";

// The web push service worker (`26.3`), served at the root so its scope is the whole app.
const PUSH_WORKER = `
self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : {};
  event.waitUntil(
    self.registration.showNotification(data.title || "", {
      body: data.body || "",
      data: { url: data.url || null },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data && event.notification.data.url;
  if (url) event.waitUntil(self.clients.openWindow(url));
});
`;

// Every non-page endpoint either web app serves, as Fetch `Request` → `Response`. Both
// frameworks speak Fetch, so each app's route file is one line. See docs/reference/endpoints.md.
export class EndpointSet {
  // One handler for the process, like the container: per request would rebuild the match
  // table on every call. Error shaping is inside the chain, where a `traceId` exists.
  private readonly rpcHandler = new RPCHandler(appRouter);

  public constructor(
    private readonly container: Container,
    private readonly cors: CorsPolicy,
  ) {}

  public async rpc(request: Request): Promise<Response> {
    const preflight = this.cors.preflight(request);
    if (preflight) return preflight;

    const { matched, response } = await this.rpcHandler.handle(request, {
      prefix: "/api/rpc",
      context: { container: this.container, headers: request.headers },
    });

    return this.cors.apply(request, matched ? response : new Response(null, { status: 404 }));
  }

  // Better Auth speaks Fetch, so this is the whole binding. `currentAuth`, not `auth`:
  // Google's pair can change on the platform Settings page.
  public async auth(request: Request): Promise<Response> {
    const preflight = this.cors.preflight(request);
    if (preflight) return preflight;
    const auth = await this.container.currentAuth();
    return this.cors.apply(request, await auth.handler(request));
  }

  // **Readiness, not liveness**: a 503 means "do not send me traffic yet". Uncached, or it
  // keeps reporting healthy for a TTL after the thing it describes has stopped.
  public async health(): Promise<Response> {
    const report = await this.container.health();
    return new Response(JSON.stringify(report), {
      status: report.healthy ? 200 : 503,
      headers: { "content-type": "application/json", "cache-control": "no-store" },
    });
  }

  // `/api/doc/<space>/<path>`: a public page's Markdown, read as nobody, so a granted or
  // members-only page is the same 404 as a missing one.
  public async docMarkdown(splat: string): Promise<Response> {
    const [space, ...rest] = splat.split("/");
    const path = rest.join("/") === "index" ? "" : rest.join("/");
    if (!space) return notFound();

    const container = this.container;
    const platform = await container.platform.organizationId();
    try {
      const { page } = await container.placedAt(
        platform,
        () => container.doc.readPlatform.execute(null, { space, path }),
        { replica: true },
      );
      if (!page) return notFound();

      const heading = page.description
        ? `# ${page.title}\n\n> ${page.description}\n\n`
        : `# ${page.title}\n\n`;
      return new Response(`${heading}${page.markdown}\n`, {
        headers: {
          "content-type": "text/markdown; charset=utf-8",
          // Public by construction: only a public page reaches this line.
          "cache-control": "public, max-age=60, s-maxage=300, stale-while-revalidate=86400",
        },
      });
    } catch (error) {
      if (isNotFound(error)) return notFound();
      throw error;
    }
  }

  // `/api/doc-nav/<space>?v=<version>`: a platform space's whole tree. The version is in
  // the URL, so the answer for it never changes.
  public async docNav(request: Request, slug: string): Promise<Response> {
    if (slug.length === 0 || slug.length > 60) return notFound();

    const container = this.container;
    const viewer = await container.principals.fromHeaders(request.headers);
    const platform = await container.platform.organizationId();
    try {
      const tree = await container.placedAt(
        platform,
        () => container.doc.readPlatformNav.execute(viewer, { slug }),
        { replica: true },
      );
      const current = new URL(request.url).searchParams.get("v") === String(tree.version);
      return Response.json(tree, { headers: DocCachePolicy.navHeaders(request.headers, current) });
    } catch (error) {
      if (isNotFound(error)) return notFound();
      throw error;
    }
  }

  // `/api/doc-image/<organization>/<space>/<type>/<id>`: a redirect to a signed URL for
  // whoever may read that page. The bucket itself is never public.
  public async docImage(request: Request, splat: string): Promise<Response> {
    const [organization, space, extension, id, ...extra] = splat.split("/");
    const organizationId = Identifiers.organizationId.safeParse(organization);
    const spaceId = Identifiers.docSpaceId.safeParse(space);
    // An image id is a bare uuid: images are files in a space, not rows with a brand.
    const image = z.uuid().safeParse(id);
    if (
      !organizationId.success ||
      !spaceId.success ||
      !image.success ||
      !extension ||
      extra.length > 0
    ) {
      return notFound();
    }

    // Only the viewer's own organization or the platform's can answer, so nothing else is
    // placed: a guessed id would otherwise be a shard lookup and an error log each.
    const container = this.container;
    const viewer = await container.principals.fromHeaders(request.headers);
    const platform = await container.platform.organizationId();
    if (organizationId.data !== platform && viewer?.organizationId !== organizationId.data) {
      return notFound();
    }
    try {
      const opened = await container.placedAt(
        organizationId.data,
        () =>
          container.doc.openImage.execute(viewer, {
            organizationId: organizationId.data,
            spaceId: spaceId.data,
            extension,
            id: image.data,
          }),
        { replica: true },
      );
      return new Response(null, {
        status: 302,
        headers: {
          location: opened.url,
          // Inside the signed URL's hour, and private unless the space is public, so a
          // shared cache never hands one reader's image to another.
          "cache-control": opened.public ? "public, max-age=300" : "private, max-age=300",
        },
      });
    } catch (error) {
      if (isNotFound(error)) return notFound();
      throw error;
    }
  }

  // `/llms.txt`: every public page, one line each, linking its Markdown — the index an
  // agent reads first. See https://llmstxt.org for the shape.
  public async llmsTxt(request: Request): Promise<Response> {
    const origin = new URL(request.url).origin;
    const container = this.container;
    const platform = await container.platform.organizationId();

    const body = await container.placedAt(
      platform,
      async () => {
        const { items } = await container.doc.listPlatformSpaces.execute(null);
        const lines = ["# Documentation", ""];
        for (const space of items) {
          // The whole tree, read as nobody: a page linked to a feature is for signed-in
          // readers and is left out.
          const { nav } = await container.doc.readPlatformNav.execute(null, { slug: space.slug });
          lines.push(`## ${space.title}`, "");
          if (space.description) lines.push(`> ${space.description}`, "");
          for (const page of EndpointSet.flatten(nav)) {
            lines.push(`- [${page.title}](${origin}/api/doc/${space.slug}/${page.path})`);
          }
          lines.push("");
        }
        return lines.join("\n");
      },
      { replica: true },
    );

    return new Response(body, {
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "public, max-age=300, s-maxage=300, stale-while-revalidate=86400",
      },
    });
  }

  // Revalidated on every load: a cached worker is one the next fix never reaches.
  public pushWorker(): Response {
    return new Response(PUSH_WORKER, {
      headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": "no-cache" },
    });
  }

  // The published pages in reading order. Sections and links carry no Markdown of their own.
  private static flatten(nav: readonly DocNavNodeDto[]): { title: string; path: string }[] {
    return nav.flatMap((node) => [
      ...(node.kind === "page" && node.path ? [{ title: node.title, path: node.path }] : []),
      ...EndpointSet.flatten(node.children),
    ]);
  }
}
