import type {
  AssistantProviderName,
  EmbeddingProviderName,
  PlatformSettingsGroup,
  UserId,
} from "../import.js";

// Every field null means "the deployment's value", so a row overrides only what was saved.
export interface AssistantSettingsValues {
  readonly provider: AssistantProviderName | null;
  readonly model: string | null;
  readonly endpoint: string | null;
  readonly maxOutputTokens: number | null;
  readonly orgDailyTokens: number | null;
  readonly activePerUser: number | null;
}

export interface EmbeddingSettingsValues {
  readonly provider: EmbeddingProviderName | null;
  readonly model: string | null;
}

export interface GoogleAuthSettingsValues {
  readonly clientId: string | null;
}

interface SettingsRow<G extends PlatformSettingsGroup, V> {
  readonly group: G;
  readonly values: V;
  // The group's one key, under `SETTINGS_SECRET_KEY`. Never sent to a client.
  readonly secretCiphertext: string | null;
  readonly updatedAt: Date;
  readonly updatedBy: UserId;
}

export type PlatformSettingsRecord =
  | SettingsRow<"assistant", AssistantSettingsValues>
  | SettingsRow<"embedding", EmbeddingSettingsValues>
  | SettingsRow<"google_auth", GoogleAuthSettingsValues>;

// One row per group, deployment-wide. An absent row is the deployment's own values.
export abstract class PlatformSettingsRepository {
  public abstract findAll(): Promise<readonly PlatformSettingsRecord[]>;

  public abstract save(record: PlatformSettingsRecord): Promise<void>;

  public abstract delete(group: PlatformSettingsGroup): Promise<void>;
}
