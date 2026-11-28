import {
  type DeploymentSettings,
  type PlatformSettingsRecord,
  type PlatformSettingsRepository,
  PlatformSettingsResolver,
} from "@loadbearing/application";
import { Identifiers } from "@loadbearing/contracts";
import { SilentLogger } from "@loadbearing/observability";
import { describe, expect, it } from "vitest";
import { ProviderAssistantModelResolver } from "../../src/provider/provider-assistant-model.resolver.js";

const ACTOR = Identifiers.userId.parse("018f8c00-0000-7000-8000-000000000011");

const DEPLOYMENT: DeploymentSettings = {
  assistant: {
    provider: "none",
    apiKey: null,
    model: null,
    endpoint: null,
    maxOutputTokens: 1024,
    orgDailyTokens: 0,
    activePerUser: 2,
  },
  embedding: { provider: "none", apiKey: null, model: null },
  googleAuth: { clientId: null, clientSecret: null },
};

const harness = () => {
  const rows: PlatformSettingsRecord[] = [];
  const repository = {
    findAll: () => Promise.resolve([...rows]),
  } as unknown as PlatformSettingsRepository;
  const settings = new PlatformSettingsResolver(repository, null, DEPLOYMENT);
  const resolver = new ProviderAssistantModelResolver(settings, new SilentLogger(), 0);
  const saved = (values: Partial<Record<string, unknown>>) => {
    rows.splice(0, rows.length, {
      group: "assistant",
      values: {
        provider: null,
        model: null,
        endpoint: null,
        maxOutputTokens: null,
        orgDailyTokens: null,
        activePerUser: null,
        ...values,
      },
      secretCiphertext: null,
      updatedAt: new Date(),
      updatedBy: ACTOR,
    } as PlatformSettingsRecord);
    settings.invalidate();
  };
  return { resolver, saved };
};

describe("ProviderAssistantModelResolver", () => {
  it("is off with `.env`'s `none`, and on once the Settings page saves a provider", async () => {
    const { resolver, saved } = harness();
    expect((await resolver.current()).model).toBeNull();

    saved({ provider: "fake", activePerUser: 5 });
    const on = await resolver.current();
    expect(on.model?.model).toBe("canned");
    expect(on.activePerUser).toBe(5);
    expect(on.maxOutputTokens).toBe(1024);
  });

  // A limit change must not throw away an adapter that may hold an open connection pool.
  it("reuses the adapter when only a limit changes, and rebuilds it when the model does", async () => {
    const { resolver, saved } = harness();
    saved({ provider: "fake" });
    const first = (await resolver.current()).model;

    saved({ provider: "fake", orgDailyTokens: 10 });
    expect((await resolver.current()).model).toBe(first);

    saved({ provider: "openrouter", model: "anthropic/claude-sonnet-5.5" });
    const next = (await resolver.current()).model;
    expect(next).not.toBe(first);
    expect(next?.model).toBe("anthropic/claude-sonnet-5.5");
  });
});
