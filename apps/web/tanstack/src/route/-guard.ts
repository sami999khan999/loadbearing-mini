import { redirect } from "@tanstack/react-router";
import {
  type CapabilitySetDto,
  type PermissionKey,
  RouteAccess,
  type SessionUser,
} from "~/import.js";

// The third of four enforcement surfaces, and still not the real gate. The leading
// hyphen keeps it out of the route tree. See docs/reference/enforcement-surfaces.md.
export class RouteGuard {
  private constructor() {}

  public static requirePermission(permission: PermissionKey, goalId?: string) {
    return ({ context }: { context: { capabilities: CapabilitySetDto } }): void => {
      if (!RouteAccess.allows(context.capabilities, permission, goalId)) {
        throw redirect({ to: RouteAccess.FORBIDDEN });
      }
    };
  }

  public static firstPlatformPage() {
    return ({ context }: { context: { capabilities: CapabilitySetDto } }): never => {
      throw redirect({ to: RouteAccess.firstPlatformPage(context.capabilities) });
    };
  }

  public static requireSession() {
    return ({
      context,
      location,
    }: {
      context: { user: SessionUser | null };
      location: { href: string };
    }): void => {
      // The destination travels, or a deep link lands on `/` after the sign-in it
      // triggered. `href` is path and search, which is the shape `RedirectSearch` accepts.
      if (!context.user) {
        throw redirect({ to: RouteAccess.SIGN_IN, search: { redirect: location.href } });
      }
    };
  }
}
