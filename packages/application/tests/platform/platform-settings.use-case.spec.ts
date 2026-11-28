import { Identifiers, type PlatformSettingsGroup } from "@loadbearing/contracts";
import { ConflictError, ForbiddenError } from "@loadbearing/errors";
import { CapabilitySet, type PermissionKey } from "@loadbearing/permissions";
import { describe, expect, it } from "vitest";
import { GetPlatformSettingsUseCase } from "../../src/platform/get-platform-settings.use-case.js";
import type { PlatformReader } from "../../src/platform/platform.reader.js";
import type {
  PlatformSettingsRecord,
  PlatformSettingsRepository,
} from "../../src/platform/platform-settings.repository.js";
import { PlatformSettingsResolver } from "../../src/platform/platform-settings.resolver.js";
import type { DeploymentSettings } from "../../src/platform/platform-settings.rules.js";
import { ResetPlatformSettingsUseCase } from "../../src/platform/reset-platform-settings.use-case.js";
import { SavePlatformSettingsUseCase } from "../../src/platform/save-platform-settings.use-case.js";
import type {
  ActivityLogger,
  OrganizationReader,
  QueuePublisher,
  SecretCipher,
  UnitOfWork,
} from "../../src/port/index.js";
import { Authorizer } from "../../src/primitive/authorizer.js";
import { Principal } from "../../src/primitive/principal.js";

const PLATFORM = Identifiers.organizationId.parse("018f8c00-0000-7000-8000-000000000001");
const ACTOR = Identifiers.userId.parse("018f8c00-0000-7000-8000-000000000011");
const TENANT = Identifiers.organizationId.parse("018f8c00-0000-7000-8000-000000000020");

const DEPLOYMENT: DeploymentSettings = {
  assistant: {
    provider: "none",
    apiKey: "env-key",
    model: null,
    endpoint: null,
    maxOutputTokens: 1024,
    orgDailyTokens: 0,
    activePerUser: 2,
  },
  embedding: { provider: "none", apiKey: null, model: null },
  googleAuth: { clientId: null, clientSecret: null },
};

class Rows implements PlatformSettingsRepository {
  public readonly rows = new Map<PlatformSettingsGroup, PlatformSettingsRecord>();
  public reads = 0;
  public findAll() {
    this.reads += 1;
    return Promise.resolve([...this.rows.values()]);
  }
  public save(record: PlatformSettingsRecord) {
    this.rows.set(record.group, record);
    return Promise.resolve();
  }
  public delete(group: PlatformSettingsGroup) {
    this.rows.delete(group);
    return Promise.resolve();
  }
}

const cipher = {
  encrypt: (plain: string) => `sealed:${plain}`,
  decrypt: (sealed: string) => {
    if (!sealed.startsWith("sealed:")) throw new Error("bad tag");
    return sealed.slice(7);
  },
} as SecretCipher;

const harness = (options: { cipher?: boolean; now?: () => number } = {}) => {
  const rows = new Rows();
  const audited: { action: string; payload: unknown }[] = [];
  const activity = {
    record: (_actor: unknown, action: string, payload: unknown) => {
      audited.push({ action, payload });
      return Promise.resolve();
    },
  } as unknown as ActivityLogger;
  const sealer = options.cipher === false ? null : cipher;
  const resolver = new PlatformSettingsResolver(rows, sealer, DEPLOYMENT, options.now);
  const platform = { organizationId: () => Promise.resolve(PLATFORM) } as unknown as PlatformReader;
  const uow = { run: <T>(work: () => Promise<T>) => work() } as unknown as UnitOfWork;
  const queued: { queue: string; payload: unknown; name?: string }[] = [];
  const queue = {
    publish: (name: string, payload: unknown, options?: { name?: string }) => {
      queued.push({ queue: name, payload, ...(options?.name ? { name: options.name } : {}) });
      return Promise.resolve();
    },
  } as unknown as QueuePublisher;
  const organizations = {
    page: (after: string | null) => Promise.resolve(after === null ? [TENANT] : []),
  } as unknown as OrganizationReader;
  const auth = new Authorizer();
  return {
    rows,
    audited,
    queued,
    resolver,
    get: new GetPlatformSettingsUseCase(auth, resolver),
    save: new SavePlatformSettingsUseCase(
      auth,
      rows,
      sealer,
      resolver,
      platform,
      activity,
      uow,
      { now: () => new Date("2026-11-28T00:00:00.000Z") },
      queue,
      organizations,
    ),
    reset: new ResetPlatformSettingsUseCase(auth, rows, resolver, platform, activity, uow),
  };
};

const actor = (keys: readonly PermissionKey[]) =>
  new Principal(
    PLATFORM,
    ACTOR,
    CapabilitySet.from({
      wildcard: false,
      org: { grants: [], denies: [] },
      goals: {},
      platform: { grants: keys, denies: [] },
    }),
  );

const ADMIN = actor(["platform.settings.read", "platform.settings.manage"]);

const assistant = {
  group: "assistant" as const,
  provider: "openrouter" as const,
  model: "anthropic/claude-sonnet-5.5",
  endpoint: null,
  maxOutputTokens: null,
  orgDailyTokens: 50_000,
  activePerUser: null,
};

describe("platform settings", () => {
  it("reports every value as the deployment's while nothing is saved", async () => {
    const view = await harness().get.execute(actor(["platform.settings.read"]));

    expect(view.assistant.provider).toEqual({ value: "none", source: "env" });
    expect(view.assistant.apiKey).toEqual({ set: true, source: "env" });
    expect(view.googleAuth.clientSecret).toEqual({ set: false, source: "env" });
    expect(view.canStoreSecrets).toBe(true);
  });

  it("overrides only the fields saved, and never returns the key it stored", async () => {
    const h = harness();
    const view = await h.save.execute(ADMIN, { ...assistant, apiKey: "sk-or-secret" });

    expect(view.assistant.provider).toEqual({ value: "openrouter", source: "saved" });
    expect(view.assistant.maxOutputTokens).toEqual({ value: 1024, source: "env" });
    expect(view.assistant.apiKey).toEqual({ set: true, source: "saved" });
    expect(JSON.stringify(view)).not.toContain("sk-or-secret");
    expect(h.rows.rows.get("assistant")?.secretCiphertext).toBe("sealed:sk-or-secret");

    const effective = await h.resolver.current();
    expect(effective.assistant.apiKey).toEqual({ value: "sk-or-secret", source: "saved" });
  });

  it("keeps the stored key when a save leaves it out, and falls back to env when cleared", async () => {
    const h = harness();
    await h.save.execute(ADMIN, { ...assistant, apiKey: "sk-or-secret" });
    await h.save.execute(ADMIN, { ...assistant, model: "openai/gpt-5-mini" });
    expect((await h.resolver.current()).assistant.apiKey.value).toBe("sk-or-secret");

    await h.save.execute(ADMIN, { ...assistant, apiKey: null });
    expect((await h.resolver.current()).assistant.apiKey).toEqual({
      value: "env-key",
      source: "env",
    });
  });

  it("audits the group and the saved fields, never the key", async () => {
    const h = harness();
    await h.save.execute(ADMIN, { ...assistant, apiKey: "sk-or-secret" });

    expect(h.audited).toEqual([
      {
        action: "platform.settings.saved",
        payload: {
          group: "assistant",
          saved: ["provider", "model", "orgDailyTokens"],
          keyChanged: true,
        },
      },
    ]);
  });

  it("refuses a key without SETTINGS_SECRET_KEY, but saves the rest", async () => {
    const h = harness({ cipher: false });
    await expect(h.save.execute(ADMIN, { ...assistant, apiKey: "sk" })).rejects.toBeInstanceOf(
      ConflictError,
    );

    const view = await h.save.execute(ADMIN, assistant);
    expect(view.canStoreSecrets).toBe(false);
    expect(view.assistant.provider.source).toBe("saved");
  });

  it("uses the deployment's key when a stored one will not decrypt", async () => {
    const h = harness();
    h.rows.rows.set("assistant", {
      group: "assistant",
      values: { ...assistant },
      secretCiphertext: "rotated-key",
      updatedAt: new Date(),
      updatedBy: ACTOR,
    });

    const effective = await h.resolver.current();
    expect(effective.assistant.apiKey).toEqual({ value: "env-key", source: "env" });
    expect(effective.unusable).toEqual(["assistant"]);
  });

  it("resets one group to the deployment's values and audits it", async () => {
    const h = harness();
    await h.save.execute(ADMIN, { ...assistant, apiKey: "sk" });
    const view = await h.reset.execute(ADMIN, { group: "assistant" });

    expect(view.assistant.provider).toEqual({ value: "none", source: "env" });
    expect(h.rows.rows.size).toBe(0);
    expect(h.audited.at(-1)).toEqual({
      action: "platform.settings.reset",
      payload: { group: "assistant" },
    });
  });

  it("refuses a reader without the key, and a save without manage", async () => {
    const h = harness();
    await expect(h.get.execute(actor([]))).rejects.toBeInstanceOf(ForbiddenError);
    await expect(
      h.save.execute(actor(["platform.settings.read"]), assistant),
    ).rejects.toBeInstanceOf(ForbiddenError);
    await expect(
      h.reset.execute(actor(["platform.settings.read"]), { group: "assistant" }),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  // Search reads only the active model's vectors, so each tenant's chunks are re-embedded.
  it("queues every tenant's reembed when the embedding provider changes, and not otherwise", async () => {
    const h = harness();
    await h.save.execute(ADMIN, { ...assistant, apiKey: "sk" });
    expect(h.queued).toEqual([]);

    await h.save.execute(ADMIN, {
      group: "embedding",
      provider: "gemini",
      model: null,
      apiKey: "gk",
    });
    expect(h.queued).toEqual([
      { queue: "embedding", payload: { organizationId: TENANT }, name: "reembed" },
    ]);

    await h.save.execute(ADMIN, { group: "embedding", provider: "gemini", model: null });
    expect(h.queued).toHaveLength(1);
  });

  // Every web and worker process reads the row at most once a minute.
  it("re-reads the rows once the recheck window has passed, and not before", async () => {
    let now = 0;
    const h = harness({ now: () => now });
    await Promise.all([h.resolver.current(), h.resolver.current(), h.resolver.current()]);
    expect(h.rows.reads).toBe(1);

    now = PlatformSettingsResolver.RECHECK_MS - 1;
    await h.resolver.current();
    expect(h.rows.reads).toBe(1);

    now = PlatformSettingsResolver.RECHECK_MS;
    await h.resolver.current();
    expect(h.rows.reads).toBe(2);
  });
});
