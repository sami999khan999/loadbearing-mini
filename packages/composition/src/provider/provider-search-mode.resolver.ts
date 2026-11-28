import {
  AiSearchModeResolver,
  type Logger,
  type PlatformSettingsResolver,
  type SearchMode,
} from "../import.js";
import { ProviderFactory } from "./provider.factory.js";

// The embedding provider the platform Settings page or `.env` names. A new provider or model
// leaves old vectors unread until `ReembedChunksUseCase` has re-embedded them.
export class ProviderSearchModeResolver extends AiSearchModeResolver {
  private built: { readonly key: string; readonly mode: SearchMode } | null = null;

  public constructor(
    private readonly settings: PlatformSettingsResolver,
    private readonly logger: Logger,
    // The width of the `vector` column: a migration, never a setting.
    private readonly dimensions: number,
  ) {
    super();
  }

  public override async current(): Promise<SearchMode> {
    const effective = await this.settings.current();
    const e = effective.embedding;
    const choice = {
      provider: e.provider.value,
      apiKey: e.apiKey.value,
      model: e.model.value,
      dimensions: this.dimensions,
    };
    const key = JSON.stringify(choice);
    if (this.built?.key !== key) {
      if (effective.unusable.includes("embedding")) {
        this.logger.emit("platform.settings.unusable", { group: "embedding" });
      }
      this.built = { key, mode: ProviderFactory.searchMode(choice, this.logger) };
    }
    return this.built.mode;
  }
}
