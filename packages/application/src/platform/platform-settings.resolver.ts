import type { SecretCipher } from "../port/index.js";
import type { PlatformSettingsRepository } from "./platform-settings.repository.js";
import {
  type DeploymentSettings,
  type EffectivePlatformSettings,
  PlatformSettingsRules,
} from "./platform-settings.rules.js";

interface Cached {
  readonly checkedAt: number;
  readonly settings: EffectivePlatformSettings;
}

// The settings in force, re-read at most once a minute, so a save on the platform page
// reaches every web and worker process within that without a restart.
export class PlatformSettingsResolver {
  public static readonly RECHECK_MS = 60_000;
  private cached: Cached | null = null;
  private loading: Promise<EffectivePlatformSettings> | null = null;

  public constructor(
    private readonly settings: PlatformSettingsRepository,
    private readonly cipher: SecretCipher | null,
    public readonly deployment: DeploymentSettings,
    private readonly now: () => number = Date.now,
  ) {}

  public get canStoreSecrets(): boolean {
    return this.cipher !== null;
  }

  public async current(): Promise<EffectivePlatformSettings> {
    const cached = this.cached;
    if (cached && this.now() - cached.checkedAt < PlatformSettingsResolver.RECHECK_MS) {
      return cached.settings;
    }
    // One read per expiry, however many answers and searches arrive in that moment.
    this.loading ??= this.load(cached).finally(() => {
      this.loading = null;
    });
    return this.loading;
  }

  // After a save in this process, so the operator's next read shows what they saved.
  public invalidate(): void {
    this.cached = null;
  }

  private async load(previous: Cached | null): Promise<EffectivePlatformSettings> {
    try {
      const rows = await this.settings.findAll();
      const settings = PlatformSettingsRules.merge(this.deployment, rows, this.cipher);
      this.cached = { checkedAt: this.now(), settings };
      return settings;
    } catch (error) {
      // A database blip keeps the last known values rather than failing every caller.
      if (previous) return previous.settings;
      throw error;
    }
  }
}
