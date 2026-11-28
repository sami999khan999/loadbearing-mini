import type { PlatformSettingsDto } from "../import.js";
import type { Authorizer, Principal } from "../primitive/index.js";
import type { PlatformSettingsResolver } from "./platform-settings.resolver.js";
import { PlatformSettingsRules } from "./platform-settings.rules.js";

// What is in force and where each value came from. Keys are reported as set, never shown.
export class GetPlatformSettingsUseCase {
  public constructor(
    private readonly authorizer: Authorizer,
    private readonly resolver: PlatformSettingsResolver,
  ) {}

  public async execute(actor: Principal): Promise<PlatformSettingsDto> {
    this.authorizer.assert(actor, "platform.settings.read");

    return PlatformSettingsRules.view(await this.resolver.current(), this.resolver.canStoreSecrets);
  }
}
