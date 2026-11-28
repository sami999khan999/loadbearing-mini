import {
  type AssistantModel,
  type AssistantProviderName,
  CannedAssistantModel,
  type EmbeddingProviderName,
  GeminiAssistantModel,
  GeminiEmbeddingProvider,
  type Logger,
  OpenAiAssistantModel,
  OpenAiEmbeddingProvider,
  type SearchMode,
} from "../import.js";

export interface AssistantProviderChoice {
  readonly provider: AssistantProviderName;
  readonly apiKey: string | null;
  readonly model: string | null;
  readonly endpoint: string | null;
  readonly fakeDelayMs: number;
}

export interface EmbeddingProviderChoice {
  readonly provider: EmbeddingProviderName;
  readonly apiKey: string | null;
  readonly model: string | null;
  readonly dimensions: number;
}

// The one place a vendor is chosen, as a `case` the compiler checks, from `.env` or the
// platform Settings page alike. The default models are each vendor's small one.
export class ProviderFactory {
  private constructor() {}

  // OpenRouter is OpenAI's wire at another endpoint, so it is the same adapter.
  public static assistantModel(
    choice: AssistantProviderChoice,
    logger: Logger,
  ): AssistantModel | null {
    const key = choice.apiKey ?? "";
    const endpoint = choice.endpoint ? { endpoint: choice.endpoint } : {};
    switch (choice.provider) {
      case "none":
        return null;
      case "fake":
        return new CannedAssistantModel({ delayMs: choice.fakeDelayMs });
      case "openai":
        return new OpenAiAssistantModel(
          { apiKey: key, model: choice.model ?? "gpt-4.1-mini", ...endpoint },
          logger,
        );
      case "openrouter":
        return new OpenAiAssistantModel(
          {
            apiKey: key,
            model: choice.model ?? "openai/gpt-4.1-mini",
            endpoint: choice.endpoint ?? "https://openrouter.ai/api/v1",
          },
          logger,
        );
      case "gemini":
        return new GeminiAssistantModel(
          { apiKey: key, model: choice.model ?? "gemini-2.5-flash", ...endpoint },
          logger,
        );
    }
  }

  // Both vendors are cut to `dimensions`, the width of the `vector` column.
  public static searchMode(choice: EmbeddingProviderChoice, logger: Logger): SearchMode {
    const apiKey = choice.apiKey ?? "";
    switch (choice.provider) {
      case "none":
        return { kind: "lexical" };
      case "openai":
        return {
          kind: "semantic",
          provider: new OpenAiEmbeddingProvider(
            {
              apiKey,
              model: choice.model ?? "text-embedding-3-small",
              dimensions: choice.dimensions,
            },
            logger,
          ),
        };
      case "gemini":
        return {
          kind: "semantic",
          provider: new GeminiEmbeddingProvider(
            {
              apiKey,
              model: choice.model ?? "gemini-embedding-001",
              dimensions: choice.dimensions,
            },
            logger,
          ),
        };
    }
  }
}
