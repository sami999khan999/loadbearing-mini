import { SilentLogger } from "@loadbearing/observability";
import { describe, expect, it } from "vitest";
import { ProviderFactory } from "../../src/provider/provider.factory.js";

const logger = new SilentLogger();
const choice = { apiKey: "k", model: null, endpoint: null, fakeDelayMs: 0 };

describe("ProviderFactory", () => {
  // `AI.1`: the assistant is off unless a provider is named.
  it("builds no model for none, the canned one for fake, and each provider's default", () => {
    expect(ProviderFactory.assistantModel({ ...choice, provider: "none" }, logger)).toBeNull();
    expect(ProviderFactory.assistantModel({ ...choice, provider: "fake" }, logger)?.model).toBe(
      "canned",
    );
    expect(
      ProviderFactory.assistantModel({ ...choice, provider: "openrouter" }, logger)?.model,
    ).toBe("openai/gpt-4.1-mini");
    expect(ProviderFactory.assistantModel({ ...choice, provider: "gemini" }, logger)?.model).toBe(
      "gemini-2.5-flash",
    );
    expect(
      ProviderFactory.assistantModel({ ...choice, provider: "openai", model: "gpt-x" }, logger)
        ?.model,
    ).toBe("gpt-x");
  });

  it("searches text with no provider, and by meaning with one", () => {
    const base = { apiKey: "k", model: null, dimensions: 1536 };
    expect(ProviderFactory.searchMode({ ...base, provider: "none" }, logger).kind).toBe("lexical");
    const mode = ProviderFactory.searchMode({ ...base, provider: "gemini" }, logger);
    expect(mode.kind === "semantic" && mode.provider.model).toBe("gemini-embedding-001");
  });
});
