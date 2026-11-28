import { z } from "../import.js";
import { Identifiers } from "../primitive/index.js";

export class PlatformContract {
  private constructor() {}

  // One effective setting and where it came from, so the page can say "from env".
  private static setting<T extends z.ZodType>(value: T) {
    return z.object({ value, source: PlatformContract.settingSource });
  }

  // Three states per dependency, and the third is the one that matters: `null` is "this
  // deployment runs none", which is neither healthy nor degraded.
  public static readonly dependency = z.boolean().nullable();

  public static readonly health = z.object({
    healthy: z.boolean(),
    database: z.boolean(),
    cache: z.boolean(),
    queue: z.boolean(),
    analytics: PlatformContract.dependency,
    realtime: PlatformContract.dependency,
  });

  public static readonly organization = z.object({
    id: Identifiers.organizationId,
    slug: z.string().min(1),
    name: z.string().min(1),
  });

  // Node standbys folded into one reading, `null` when the deployment runs none — `25.1`.
  // `lagSeconds` is null exactly when a standby could not be asked.
  public static readonly replica = z.object({
    healthy: z.boolean(),
    lagSeconds: z.number().nullable(),
    readsEnabled: z.boolean(),
  });

  public static readonly status = z.object({
    organization: PlatformContract.organization,
    health: PlatformContract.health,
    replica: PlatformContract.replica.nullable(),
  });

  // The slug travels with the id and the server compares them. A confirmation only
  // the browser checks is a confirmation the API does not have.
  public static readonly tenantDelete = z.object({
    organizationId: Identifiers.organizationId,
    slug: z.string().min(1).max(64),
  });

  public static readonly replicaToggle = z.object({ enabled: z.boolean() });

  // The key is a string, not the flag union: a row can outlive the code that declared it,
  // and the list shows that row as orphaned rather than failing to parse it.
  public static readonly flagTarget = z.object({
    organizationId: Identifiers.organizationId,
    slug: z.string(),
  });

  public static readonly flag = z.object({
    key: z.string(),
    owner: z.string().nullable(),
    expiresOn: z.string().nullable(),
    description: z.string().nullable(),
    isEnabled: z.boolean(),
    targets: z.array(PlatformContract.flagTarget).readonly(),
    orphaned: z.boolean(),
    updatedAt: z.date().nullable(),
  });

  public static readonly flagList = z.object({
    items: z.array(PlatformContract.flag).readonly(),
  });

  public static readonly flagToggle = z.object({
    key: z.string().trim().min(1).max(128),
    enabled: z.boolean(),
  });

  // Entitlement. Keys are strings rather than the permission union: a plan row can
  // outlive a key the catalog dropped, and the screen shows it rather than failing.
  public static readonly plan = z.object({
    key: z.string(),
    name: z.string(),
    description: z.string(),
    isUnlimited: z.boolean(),
    isSystem: z.boolean(),
    permissions: z.array(z.string()).readonly(),
    organizations: z.number().int().nonnegative(),
  });

  public static readonly planList = z.object({
    items: z.array(PlatformContract.plan).readonly(),
    defaultPlanKey: z.string(),
  });

  public static readonly planSave = z.object({
    key: z.string().trim().min(1).max(63),
    name: z.string().trim().min(1).max(80),
    description: z.string().trim().max(500),
    permissions: z.array(z.string().min(1).max(128)).max(500),
  });

  public static readonly planRef = z.object({ key: z.string().trim().min(1).max(63) });

  // An id or a slug, whichever the operator is holding, as `tenantLookup` takes it.
  public static readonly organizationRef = z.object({
    organization: z.string().trim().min(1).max(128),
  });

  public static readonly adjustmentEffect = z.enum(["add", "remove"]);

  public static readonly adjustment = z.object({
    organizationId: Identifiers.organizationId,
    permission: z.string(),
    effect: PlatformContract.adjustmentEffect,
    reason: z.string(),
    expiresAt: z.date().nullable(),
    createdAt: z.date(),
  });

  public static readonly roleCoverage = z.object({
    key: z.string(),
    name: z.string(),
    listed: z.number().int().nonnegative(),
    entitled: z.number().int().nonnegative(),
  });

  public static readonly organizationEntitlement = z.object({
    organization: z.object({ id: Identifiers.organizationId, slug: z.string(), name: z.string() }),
    planKey: z.string(),
    adjustments: z.array(PlatformContract.adjustment).readonly(),
    entitled: z.array(z.string()).readonly(),
    roles: z.array(PlatformContract.roleCoverage).readonly(),
  });

  public static readonly planAssign = z.object({
    organization: z.string().trim().min(1).max(128),
    planKey: z.string().trim().min(1).max(63),
  });

  // `coerce`, because a date arrives as a string over the OpenAPI adapter. Null is permanent.
  public static readonly adjustmentSave = z.object({
    organization: z.string().trim().min(1).max(128),
    permission: z.string().trim().min(1).max(128),
    effect: PlatformContract.adjustmentEffect,
    reason: z.string().trim().min(1).max(500),
    expiresAt: z.coerce.date().nullable(),
  });

  // Every key the closure reached, so the screen can say "also removed: member.invite".
  public static readonly adjusted = z.object({ permissions: z.array(z.string()).readonly() });

  public static readonly adjustmentClear = z.object({
    organization: z.string().trim().min(1).max(128),
    permission: z.string().trim().min(1).max(128),
  });

  // ── accounts (`AX6.6`) ─────────────────────────────────────────────────────
  public static readonly accountQuery = z.object({ email: z.string().trim().email().max(254) });

  public static readonly accountMembership = z.object({
    organizationId: Identifiers.organizationId,
    name: z.string(),
    slug: z.string(),
    roleName: z.string(),
    deactivated: z.boolean(),
  });

  public static readonly accountDeny = z.object({
    id: z.string(),
    organizationId: Identifiers.organizationId,
    permission: z.string(),
    reason: z.string().nullable(),
    createdAt: z.date(),
  });

  public static readonly account = z.object({
    userId: Identifiers.userId,
    email: z.string(),
    name: z.string(),
    suspendedAt: z.date().nullable(),
    memberships: z.array(PlatformContract.accountMembership).readonly(),
    denies: z.array(PlatformContract.accountDeny).readonly(),
  });

  // A reason on both: each is audited in every tenant the account belongs to, and an
  // admin there reads why before they read anything else.
  public static readonly accountSuspension = z.object({
    userId: Identifiers.userId,
    reason: z.string().trim().min(1).max(500),
  });

  public static readonly accountDenySave = z.object({
    userId: Identifiers.userId,
    organizationId: Identifiers.organizationId,
    permission: z.string().trim().min(1).max(128),
    reason: z.string().trim().min(1).max(500),
  });

  public static readonly accountDenyClear = z.object({
    organizationId: Identifiers.organizationId,
    overrideId: z.string().min(1).max(64),
  });

  public static readonly moduleSwitch = z.object({
    module: z.string(),
    enabled: z.boolean(),
    reason: z.string().nullable(),
    disabledAt: z.date().nullable(),
  });

  public static readonly moduleSwitchList = z.object({
    items: z.array(PlatformContract.moduleSwitch).readonly(),
  });

  // The reason is required to switch off; the use-case says so, with a field to point at.
  public static readonly moduleSwitchUpdate = z.object({
    module: z.string().trim().min(1).max(64),
    enabled: z.boolean(),
    reason: z.string().max(500),
  });

  // An id or a slug, whichever the operator is holding, as `tenantLookup` takes it.
  public static readonly flagTargetToggle = z.object({
    key: z.string().trim().min(1).max(128),
    organization: z.string().trim().min(1).max(128),
    enabled: z.boolean(),
  });

  public static readonly tenantExport = z.object({
    organizationId: Identifiers.organizationId,
  });

  public static readonly exportRequested = z.object({
    jobId: z.string().min(1),
  });

  // One export, named by its day: the third segment of every key it wrote.
  public static readonly tenantExportDay = z.object({
    organizationId: Identifiers.organizationId,
    day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  });

  // A copied doc image: its path below the export's day, and a presigned link to it.
  public static readonly tenantExportImage = z.object({
    path: z.string().min(1),
    url: z.string().min(1),
  });

  public static readonly tenantExportObject = z.object({
    key: z.string().min(1),
    day: z.string(),
    // Presigned and short-lived. Never a permanent public URL, which is why this is
    // read on every render rather than stored.
    url: z.string().min(1),
  });

  // A job id, not a tally. The delete archives every month and drops seven partitions
  // per tenant, which is minutes for a large one — too long to hold a request open.
  public static readonly deleteRequested = z.object({
    jobId: z.string().min(1),
  });

  // ── AI and sign-in settings ─────────────────────────────────────────────────
  // Mirrors `ASSISTANT_PROVIDER` and `EMBEDDING_PROVIDER` in each app's `env.ts`.
  public static readonly assistantProvider = z.enum([
    "none",
    "fake",
    "openai",
    "openrouter",
    "gemini",
  ]);
  public static readonly embeddingProvider = z.enum(["none", "openai", "gemini"]);
  public static readonly settingsGroup = z.enum(["assistant", "embedding", "google_auth"]);
  // `saved` is the platform page's row; `env` is the deployment's, its variable or default.
  public static readonly settingSource = z.enum(["saved", "env"]);

  // A key is write-only: the view says whether one is in force and where it came from.
  public static readonly secretSetting = z.object({
    set: z.boolean(),
    source: PlatformContract.settingSource,
  });

  // Null in a save means "use the deployment's value"; an absent key keeps the stored one.
  public static readonly saveSettings = z.discriminatedUnion("group", [
    z.object({
      group: z.literal("assistant"),
      provider: PlatformContract.assistantProvider.nullable(),
      model: z.string().trim().min(1).max(200).nullable(),
      endpoint: z.url().max(2_048).nullable(),
      maxOutputTokens: z.number().int().min(64).max(65_536).nullable(),
      orgDailyTokens: z.number().int().min(0).max(1_000_000_000).nullable(),
      activePerUser: z.number().int().min(1).max(50).nullable(),
      apiKey: z.string().trim().min(1).max(1_024).nullable().optional(),
    }),
    z.object({
      group: z.literal("embedding"),
      provider: PlatformContract.embeddingProvider.nullable(),
      model: z.string().trim().min(1).max(200).nullable(),
      apiKey: z.string().trim().min(1).max(1_024).nullable().optional(),
    }),
    z.object({
      group: z.literal("google_auth"),
      clientId: z.string().trim().min(1).max(512).nullable(),
      clientSecret: z.string().trim().min(1).max(1_024).nullable().optional(),
    }),
  ]);

  public static readonly resetSettings = z.object({
    group: PlatformContract.settingsGroup,
  });

  public static readonly settings = z.object({
    // False without `SETTINGS_SECRET_KEY`: no key can be stored, so none can be saved.
    canStoreSecrets: z.boolean(),
    assistant: z.object({
      provider: PlatformContract.setting(PlatformContract.assistantProvider),
      model: PlatformContract.setting(z.string().nullable()),
      endpoint: PlatformContract.setting(z.string().nullable()),
      maxOutputTokens: PlatformContract.setting(z.number().int()),
      orgDailyTokens: PlatformContract.setting(z.number().int()),
      activePerUser: PlatformContract.setting(z.number().int()),
      apiKey: PlatformContract.secretSetting,
      updatedAt: z.date().nullable(),
    }),
    embedding: z.object({
      provider: PlatformContract.setting(PlatformContract.embeddingProvider),
      model: PlatformContract.setting(z.string().nullable()),
      apiKey: PlatformContract.secretSetting,
      updatedAt: z.date().nullable(),
    }),
    googleAuth: z.object({
      clientId: PlatformContract.setting(z.string().nullable()),
      clientSecret: PlatformContract.secretSetting,
      updatedAt: z.date().nullable(),
    }),
  });
}

export type PlatformHealthDto = z.infer<typeof PlatformContract.health>;
export type TenantDeleteInput = z.infer<typeof PlatformContract.tenantDelete>;
export type ReplicaDto = z.infer<typeof PlatformContract.replica>;
export type ReplicaToggleInput = z.infer<typeof PlatformContract.replicaToggle>;
export type FlagDto = z.infer<typeof PlatformContract.flag>;
export type PlanDto = z.infer<typeof PlatformContract.plan>;
export type PlanListDto = z.infer<typeof PlatformContract.planList>;
export type PlanSaveInput = z.infer<typeof PlatformContract.planSave>;
export type PlanRefInput = z.infer<typeof PlatformContract.planRef>;
export type AdjustmentDto = z.infer<typeof PlatformContract.adjustment>;
export type OrganizationEntitlementDto = z.infer<typeof PlatformContract.organizationEntitlement>;
export type PlanAssignInput = z.infer<typeof PlatformContract.planAssign>;
export type AdjustmentSaveInput = z.infer<typeof PlatformContract.adjustmentSave>;
export type AdjustedDto = z.infer<typeof PlatformContract.adjusted>;
export type AdjustmentClearInput = z.infer<typeof PlatformContract.adjustmentClear>;
export type AccountDto = z.infer<typeof PlatformContract.account>;
export type AccountMembershipDto = z.infer<typeof PlatformContract.accountMembership>;
export type AccountDenyDto = z.infer<typeof PlatformContract.accountDeny>;
export type AccountQueryInput = z.infer<typeof PlatformContract.accountQuery>;
export type AccountSuspensionInput = z.infer<typeof PlatformContract.accountSuspension>;
export type AccountDenySaveInput = z.infer<typeof PlatformContract.accountDenySave>;
export type AccountDenyClearInput = z.infer<typeof PlatformContract.accountDenyClear>;
export type ModuleSwitchDto = z.infer<typeof PlatformContract.moduleSwitch>;
export type ModuleSwitchUpdateInput = z.infer<typeof PlatformContract.moduleSwitchUpdate>;
export type FlagTargetDto = z.infer<typeof PlatformContract.flagTarget>;
export type FlagToggleInput = z.infer<typeof PlatformContract.flagToggle>;
export type FlagTargetToggleInput = z.infer<typeof PlatformContract.flagTargetToggle>;
export type TenantExportInput = z.infer<typeof PlatformContract.tenantExport>;
export type ExportRequestedDto = z.infer<typeof PlatformContract.exportRequested>;
export type TenantExportObjectDto = z.infer<typeof PlatformContract.tenantExportObject>;
export type TenantExportDayInput = z.infer<typeof PlatformContract.tenantExportDay>;
export type TenantExportImageDto = z.infer<typeof PlatformContract.tenantExportImage>;
export type DeleteRequestedDto = z.infer<typeof PlatformContract.deleteRequested>;
export type PlatformStatusDto = z.infer<typeof PlatformContract.status>;
export type PlatformSettingsDto = z.infer<typeof PlatformContract.settings>;
export type SavePlatformSettingsInput = z.infer<typeof PlatformContract.saveSettings>;
export type ResetPlatformSettingsInput = z.infer<typeof PlatformContract.resetSettings>;
export type PlatformSettingsGroup = z.infer<typeof PlatformContract.settingsGroup>;
export type AssistantProviderName = z.infer<typeof PlatformContract.assistantProvider>;
export type EmbeddingProviderName = z.infer<typeof PlatformContract.embeddingProvider>;
