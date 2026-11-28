import type {
  AssistantProviderName,
  EmbeddingProviderName,
  PlatformSettingsDto,
  PlatformSettingsGroup,
} from "../import.js";
import type { SecretCipher } from "../port/index.js";
import type { PlatformSettingsRecord } from "./platform-settings.repository.js";

// What `.env` and the code defaults give, before the platform page has a say.
export interface DeploymentSettings {
  readonly assistant: {
    readonly provider: AssistantProviderName;
    readonly apiKey: string | null;
    readonly model: string | null;
    readonly endpoint: string | null;
    readonly maxOutputTokens: number;
    readonly orgDailyTokens: number;
    readonly activePerUser: number;
  };
  readonly embedding: {
    readonly provider: EmbeddingProviderName;
    readonly apiKey: string | null;
    readonly model: string | null;
  };
  readonly googleAuth: {
    readonly clientId: string | null;
    readonly clientSecret: string | null;
  };
}

export interface Setting<T> {
  readonly value: T;
  readonly source: "saved" | "env";
}

// The values in force, keys in plaintext: server-side only, never a view.
export interface EffectivePlatformSettings {
  readonly assistant: {
    readonly provider: Setting<AssistantProviderName>;
    readonly apiKey: Setting<string | null>;
    readonly model: Setting<string | null>;
    readonly endpoint: Setting<string | null>;
    readonly maxOutputTokens: Setting<number>;
    readonly orgDailyTokens: Setting<number>;
    readonly activePerUser: Setting<number>;
    readonly updatedAt: Date | null;
  };
  readonly embedding: {
    readonly provider: Setting<EmbeddingProviderName>;
    readonly apiKey: Setting<string | null>;
    readonly model: Setting<string | null>;
    readonly updatedAt: Date | null;
  };
  readonly googleAuth: {
    readonly clientId: Setting<string | null>;
    readonly clientSecret: Setting<string | null>;
    readonly updatedAt: Date | null;
  };
  // A saved key that would not decrypt (a rotated key): the deployment's is used instead.
  readonly unusable: readonly PlatformSettingsGroup[];
}

type Row<G extends PlatformSettingsGroup> = Extract<PlatformSettingsRecord, { group: G }>;

export class PlatformSettingsRules {
  private constructor() {}

  public static merge(
    deployment: DeploymentSettings,
    rows: readonly PlatformSettingsRecord[],
    cipher: SecretCipher | null,
  ): EffectivePlatformSettings {
    const unusable: PlatformSettingsGroup[] = [];
    const secret = (row: PlatformSettingsRecord | undefined, fallback: string | null) => {
      if (!row?.secretCiphertext) return PlatformSettingsRules.pick(null, fallback);
      try {
        if (!cipher) throw new Error("no_secret_key");
        return PlatformSettingsRules.pick(cipher.decrypt(row.secretCiphertext), fallback);
      } catch {
        unusable.push(row.group);
        return PlatformSettingsRules.pick(null, fallback);
      }
    };

    const a = PlatformSettingsRules.find(rows, "assistant");
    const e = PlatformSettingsRules.find(rows, "embedding");
    const g = PlatformSettingsRules.find(rows, "google_auth");
    const da = deployment.assistant;
    const de = deployment.embedding;

    return {
      assistant: {
        provider: PlatformSettingsRules.pick(a?.values.provider, da.provider),
        apiKey: secret(a, da.apiKey),
        model: PlatformSettingsRules.pick(a?.values.model, da.model),
        endpoint: PlatformSettingsRules.pick(a?.values.endpoint, da.endpoint),
        maxOutputTokens: PlatformSettingsRules.pick(a?.values.maxOutputTokens, da.maxOutputTokens),
        orgDailyTokens: PlatformSettingsRules.pick(a?.values.orgDailyTokens, da.orgDailyTokens),
        activePerUser: PlatformSettingsRules.pick(a?.values.activePerUser, da.activePerUser),
        updatedAt: a?.updatedAt ?? null,
      },
      embedding: {
        provider: PlatformSettingsRules.pick(e?.values.provider, de.provider),
        apiKey: secret(e, de.apiKey),
        model: PlatformSettingsRules.pick(e?.values.model, de.model),
        updatedAt: e?.updatedAt ?? null,
      },
      googleAuth: {
        clientId: PlatformSettingsRules.pick(g?.values.clientId, deployment.googleAuth.clientId),
        clientSecret: secret(g, deployment.googleAuth.clientSecret),
        updatedAt: g?.updatedAt ?? null,
      },
      unusable,
    };
  }

  // Keys become `set`, never their text: this is the only shape a client receives.
  public static view(
    effective: EffectivePlatformSettings,
    canStoreSecrets: boolean,
  ): PlatformSettingsDto {
    const hidden = (s: Setting<string | null>) => ({ set: s.value !== null, source: s.source });
    const { assistant: a, embedding: e, googleAuth: g } = effective;
    return {
      canStoreSecrets,
      assistant: {
        provider: a.provider,
        model: a.model,
        endpoint: a.endpoint,
        maxOutputTokens: a.maxOutputTokens,
        orgDailyTokens: a.orgDailyTokens,
        activePerUser: a.activePerUser,
        apiKey: hidden(a.apiKey),
        updatedAt: a.updatedAt,
      },
      embedding: {
        provider: e.provider,
        model: e.model,
        apiKey: hidden(e.apiKey),
        updatedAt: e.updatedAt,
      },
      googleAuth: {
        clientId: g.clientId,
        clientSecret: hidden(g.clientSecret),
        updatedAt: g.updatedAt,
      },
    };
  }

  private static find<G extends PlatformSettingsGroup>(
    rows: readonly PlatformSettingsRecord[],
    group: G,
  ): Row<G> | undefined {
    return rows.find((row): row is Row<G> => row.group === group);
  }

  private static pick<T>(saved: T | null | undefined, deployment: T): Setting<T> {
    return saved === null || saved === undefined
      ? { value: deployment, source: "env" }
      : { value: saved, source: "saved" };
  }
}
