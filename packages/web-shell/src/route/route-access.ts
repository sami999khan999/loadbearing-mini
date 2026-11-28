import {
  CapabilitySet,
  type CapabilitySetDto,
  ErrorNormalizer,
  type PermissionKey,
  PLATFORM_ROUTE_PERMISSION,
  ROUTES,
} from "../import.js";

// The answers a web app's route guard acts on, in one place so both routers agree. Still
// not the real gate: the procedure's `assert()` is. See docs/reference/route-access.md.
export class RouteAccess {
  private constructor() {}

  public static readonly FORBIDDEN = "/forbidden";
  public static readonly SIGN_IN = "/sign-in";

  // The same `CapabilitySet.can()` the server calls, which is why the DTO is rebuilt
  // rather than shape-checked: a second implementation is a second answer.
  public static allows(dto: CapabilitySetDto, permission: PermissionKey, goalId?: string): boolean {
    return CapabilitySet.from(dto).can(permission, goalId);
  }

  // `/platform` itself: the first page the reader may open, so a staff role holding one
  // platform key lands on it rather than on a status page it cannot read.
  public static firstPlatformPage(dto: CapabilitySetDto): string {
    const capabilities = CapabilitySet.from(dto);
    const page = (
      Object.keys(PLATFORM_ROUTE_PERMISSION) as (keyof typeof PLATFORM_ROUTE_PERMISSION)[]
    ).find((key) => capabilities.can(PLATFORM_ROUTE_PERMISSION[key]));
    return page ? ROUTES.platform[page] : RouteAccess.FORBIDDEN;
  }

  // A loader's refusal renders as not-found: `FORBIDDEN` hides like `NOT_FOUND` (`AI.4`),
  // so a page cannot be found by asking for it.
  public static hides(error: unknown): boolean {
    const { code } = ErrorNormalizer.normalize(error);
    return code === "NOT_FOUND" || code === "FORBIDDEN";
  }
}
