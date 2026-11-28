import type { PlatformSettingsDto, PlatformSettingsGroup } from "../import.js";
import type { ActivityLogger, UnitOfWork } from "../port/index.js";
import { type Authorizer, Principal } from "../primitive/index.js";
import type { PlatformReader } from "./platform.reader.js";
import type { PlatformSettingsRepository } from "./platform-settings.repository.js";
import type { PlatformSettingsResolver } from "./platform-settings.resolver.js";
import { PlatformSettingsRules } from "./platform-settings.rules.js";

// Back to `.env` for one group: the row goes, with its stored key.
export class ResetPlatformSettingsUseCase {
  public constructor(
    private readonly authorizer: Authorizer,
    private readonly settings: PlatformSettingsRepository,
    private readonly resolver: PlatformSettingsResolver,
    private readonly platform: PlatformReader,
    private readonly activity: ActivityLogger,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  public async execute(
    actor: Principal,
    input: { readonly group: PlatformSettingsGroup },
  ): Promise<PlatformSettingsDto> {
    this.authorizer.assert(actor, "platform.settings.manage");

    const auditor = new Principal(
      await this.platform.organizationId(),
      actor.userId,
      actor.capabilities,
      actor.kind,
    );

    await this.unitOfWork.run(async () => {
      await this.settings.delete(input.group);
      await this.activity.record(auditor, "platform.settings.reset", { group: input.group });
    });

    this.resolver.invalidate();
    return PlatformSettingsRules.view(await this.resolver.current(), this.resolver.canStoreSecrets);
  }
}
