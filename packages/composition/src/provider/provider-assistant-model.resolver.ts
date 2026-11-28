import {
  type AssistantModel,
  AssistantModelResolver,
  type Logger,
  type PlatformSettingsResolver,
  type ResolvedAssistant,
} from "../import.js";
import { ProviderFactory } from "./provider.factory.js";

// The chat model the platform Settings page or `.env` names, rebuilt only when the
// provider, key, model or endpoint changes, so an answer reuses the adapter it can.
export class ProviderAssistantModelResolver extends AssistantModelResolver {
  private built: { readonly key: string; readonly model: AssistantModel | null } | null = null;

  public constructor(
    private readonly settings: PlatformSettingsResolver,
    private readonly logger: Logger,
    private readonly fakeDelayMs: number,
  ) {
    super();
  }

  public override async current(): Promise<ResolvedAssistant> {
    const effective = await this.settings.current();
    const a = effective.assistant;
    const choice = {
      provider: a.provider.value,
      apiKey: a.apiKey.value,
      model: a.model.value,
      endpoint: a.endpoint.value,
      fakeDelayMs: this.fakeDelayMs,
    };
    const key = JSON.stringify(choice);
    if (this.built?.key !== key) {
      if (effective.unusable.includes("assistant")) {
        this.logger.emit("platform.settings.unusable", { group: "assistant" });
      }
      this.built = { key, model: ProviderFactory.assistantModel(choice, this.logger) };
    }
    return {
      model: this.built.model,
      maxOutputTokens: a.maxOutputTokens.value,
      orgDailyTokens: a.orgDailyTokens.value,
      activePerUser: a.activePerUser.value,
    };
  }
}
