import {
  CapabilitySet,
  type Container,
  FlagRegistry,
  type OrganizationId,
  type SessionSnapshot,
  type UserId,
} from "../import.js";

// Resolves who is asking and what they may do, and decides nothing. Not routed through
// `PrincipalBuilder` — see docs/reference/readers.md.
export class SessionSnapshotReader {
  public constructor(private readonly container: Container) {}

  public async read(headers: Headers): Promise<SessionSnapshot> {
    const container = this.container;
    const result = await container.auth.api.getSession({ headers });

    if (!result?.session) return this.anonymous();

    // A session without a tenant is treated as no session, agreeing with
    // `BetterAuthSessionResolver`: rendering a user the server would refuse is worse.
    const { activeOrganizationId } = result.session as { activeOrganizationId?: string };
    if (!activeOrganizationId) return this.anonymous();

    const userId = result.session.userId as UserId;
    const organizationId = activeOrganizationId as OrganizationId;

    // The same cache and the same merge `PrincipalBuilder` runs, so client `can()` and
    // server `assert()` answer off one set. The membership list rides along too.
    const [tenant, platform, organizations, platformOrganizationId, isActive, flags] =
      await Promise.all([
        container.capabilities.forUser(organizationId, userId),
        container.capabilities.platformFor(userId),
        container.memberships.organizationsFor(userId),
        container.platform.organizationId(),
        container.memberships.isActive(userId, organizationId),
        container.flags.onFor(organizationId),
      ]);

    // `PrincipalBuilder` returns null for a deactivated membership, so without this the
    // shell rendered and every stream it opened answered UNAUTHORIZED and reconnected.
    if (!isActive) return this.anonymous();

    const capabilities = CapabilitySet.from({
      ...tenant.toJSON(),
      platform: platform.toJSON().platform,
    });

    return {
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
        activeOrganizationId,
        organizations: organizations.map((entry) => ({
          id: entry.id,
          name: entry.name,
          roleName: entry.roleName,
          // Only ever on the user's own memberships, so no one learns the tier's id this way.
          isPlatform: entry.id === platformOrganizationId,
        })),
        // Better Auth's own column, widened onto the user by the two-factor plugin.
        twoFactorEnabled: (result.user as { twoFactorEnabled?: boolean }).twoFactorEnabled === true,
      },
      capabilities: capabilities.toJSON(),
      isPlatformOrganization: activeOrganizationId === platformOrganizationId,
      googleEnabled: await container.googleSignInEnabled(),
      // Filtered here, on the server: the browser is never sent a flag it could not use.
      flags: flags.filter((key) => FlagRegistry.instance.isClientGating(key)),
    };
  }

  // `googleEnabled` follows `.env` and the platform Settings page, so it is asked per request.
  private async anonymous(): Promise<SessionSnapshot> {
    return {
      user: null,
      capabilities: CapabilitySet.empty().toJSON(),
      isPlatformOrganization: false,
      googleEnabled: await this.container.googleSignInEnabled(),
      flags: [],
    };
  }
}
