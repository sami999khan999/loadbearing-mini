import { RouteAccess } from "~/import.js";
import { Guard } from "~/server/guard.js";
import { redirect } from "~/server/import.js";

// The platform menu's link. Never renders: it forwards to the first page the reader may open.
export default async function Page() {
  const scope = await Guard.session();
  redirect(RouteAccess.firstPlatformPage(scope.session.capabilities));
}
