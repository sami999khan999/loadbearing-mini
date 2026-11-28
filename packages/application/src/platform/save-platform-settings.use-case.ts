import {
  ConflictError,
  type OrganizationId,
  type PlatformSettingsDto,
  type SavePlatformSettingsInput,
} from "../import.js";
import type {
  ActivityLogger,
  OrganizationReader,
  QueuePublisher,
  SecretCipher,
  UnitOfWork,
} from "../port/index.js";
import { type Authorizer, Principal, QueueName } from "../primitive/index.js";
import type { PlatformReader } from "./platform.reader.js";
import type {
  PlatformSettingsRecord,
  PlatformSettingsRepository,
} from "./platform-settings.repository.js";
import type { PlatformSettingsResolver } from "./platform-settings.resolver.js";
import {
  type EffectivePlatformSettings,
  PlatformSettingsRules,
} from "./platform-settings.rules.js";

// One group's override. A null field falls back to the deployment's value; an absent key
// keeps the stored one, and null clears it.
export class SavePlatformSettingsUseCase {
  private static readonly PAGE = 500;

  public constructor(
    private readonly authorizer: Authorizer,
    private readonly settings: PlatformSettingsRepository,
    private readonly cipher: SecretCipher | null,
    private readonly resolver: PlatformSettingsResolver,
    private readonly platform: PlatformReader,
    private readonly activity: ActivityLogger,
    private readonly unitOfWork: UnitOfWork,
    private readonly clock: { now(): Date },
    private readonly queue: QueuePublisher,
    private readonly organizations: OrganizationReader,
  ) {}

  public async execute(
    actor: Principal,
    input: SavePlatformSettingsInput,
  ): Promise<PlatformSettingsDto> {
    this.authorizer.assert(actor, "platform.settings.manage");

    const secret = input.group === "google_auth" ? input.clientSecret : input.apiKey;
    if (typeof secret === "string" && !this.cipher) {
      throw new ConflictError("platform.settings", "no_secret_key");
    }

    const before = await this.resolver.current();
    const auditor = new Principal(
      await this.platform.organizationId(),
      actor.userId,
      actor.capabilities,
      actor.kind,
    );

    await this.unitOfWork.run(async () => {
      const current = (await this.settings.findAll()).find((row) => row.group === input.group);
      const secretCiphertext =
        secret === undefined
          ? (current?.secretCiphertext ?? null)
          : secret === null || !this.cipher
            ? null
            : this.cipher.encrypt(secret);

      const record = SavePlatformSettingsUseCase.record(input, {
        secretCiphertext,
        updatedAt: this.clock.now(),
        updatedBy: actor.userId,
      });
      await this.settings.save(record);

      // Which fields hold a saved value, and whether the key changed: never the key itself.
      await this.activity.record(auditor, "platform.settings.saved", {
        group: input.group,
        saved: Object.entries(record.values)
          .filter(([, value]) => value !== null)
          .map(([field]) => field),
        keyChanged: secret !== undefined,
      });
    });

    this.resolver.invalidate();
    const after = await this.resolver.current();
    if (SavePlatformSettingsUseCase.vectorsMoved(before, after)) await this.queueReembed();
    return PlatformSettingsRules.view(after, this.cipher !== null);
  }

  // Search reads only the active model's vectors, so a new provider or model needs every
  // tenant's chunks re-embedded: the jobs `pnpm ops ai-reindex` queues, deduped the same way.
  private async queueReembed(): Promise<void> {
    let after: OrganizationId | null = null;
    for (;;) {
      const page = await this.organizations.page(after, SavePlatformSettingsUseCase.PAGE);
      for (const organizationId of page) {
        await this.queue.publish(
          QueueName.EMBEDDING,
          { organizationId },
          { name: "reembed", inFlightId: `reembed_${organizationId}` },
        );
      }
      if (page.length < SavePlatformSettingsUseCase.PAGE) return;
      after = page.at(-1) ?? null;
    }
  }

  private static vectorsMoved(
    before: EffectivePlatformSettings,
    after: EffectivePlatformSettings,
  ): boolean {
    const now = after.embedding;
    return (
      now.provider.value !== "none" &&
      (now.provider.value !== before.embedding.provider.value ||
        now.model.value !== before.embedding.model.value)
    );
  }

  private static record(
    input: SavePlatformSettingsInput,
    meta: Pick<PlatformSettingsRecord, "secretCiphertext" | "updatedAt" | "updatedBy">,
  ): PlatformSettingsRecord {
    switch (input.group) {
      case "assistant":
        return {
          ...meta,
          group: "assistant",
          values: {
            provider: input.provider,
            model: input.model,
            endpoint: input.endpoint,
            maxOutputTokens: input.maxOutputTokens,
            orgDailyTokens: input.orgDailyTokens,
            activePerUser: input.activePerUser,
          },
        };
      case "embedding":
        return {
          ...meta,
          group: "embedding",
          values: { provider: input.provider, model: input.model },
        };
      case "google_auth":
        return { ...meta, group: "google_auth", values: { clientId: input.clientId } };
    }
  }
}
