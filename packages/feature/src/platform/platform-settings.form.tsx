"use client";

import { useCapabilities } from "../auth/index.js";
import { useEffect, useState } from "../client/import.js";
import { useErrorMessage } from "../error/index.js";
import { useMessages } from "../i18n/index.js";
import {
  Button,
  Callout,
  Field,
  Input,
  PlatformMutations,
  PlatformQueries,
  type PlatformSettingsDto,
  type ReactNode,
  type SavePlatformSettingsInput,
  Select,
  StatusBadge,
  useApiClient,
  useAppQuery,
} from "../import.js";

type Translate = ReturnType<typeof useMessages<"platform">>["t"];
type Source = "saved" | "env";
interface Setting<T> {
  readonly value: T;
  readonly source: Source;
}

// The `Select` cannot hold an empty value, so "use the environment's" is this word.
const ENV = "env";
const ASSISTANT_PROVIDERS = ["none", "fake", "openai", "openrouter", "gemini"] as const;
const EMBEDDING_PROVIDERS = ["none", "openai", "gemini"] as const;

// What the field holds for a setting: its saved value, or empty when the environment's applies.
const draft = (setting: Setting<string | number | null>): string =>
  setting.source === "saved" && setting.value !== null ? String(setting.value) : "";
const text = (value: string): string | null => (value.trim() === "" ? null : value.trim());
const whole = (value: string): number | null =>
  value.trim() === "" || !Number.isInteger(Number(value)) ? null : Number(value);

// The assistant, embeddings and Google sign-in, each saved or reset on its own. Keys are
// write-only: an empty field keeps the stored one, and nothing ever shows it.
export function PlatformSettingsForm() {
  const { t } = useMessages("platform");
  const describe = useErrorMessage();
  const client = useApiClient();
  const current = useAppQuery(PlatformQueries.settings(client));

  if (current.isError) return <Callout tone="danger">{describe(current.error)?.message}</Callout>;
  if (!current.isSuccess) return null;
  const settings = current.data;

  return (
    <div className="flex flex-col gap-8">
      {settings.canStoreSecrets ? null : (
        <Callout tone="warning">{t("platform.settings.noKey")}</Callout>
      )}
      <p className="text-fg-muted">{t("platform.settings.emptyMeansEnv")}</p>
      <AssistantSection settings={settings} />
      <EmbeddingSection settings={settings} />
      <GoogleSection settings={settings} />
    </div>
  );
}

interface SectionProps {
  readonly settings: PlatformSettingsDto;
}

function AssistantSection({ settings }: SectionProps) {
  const { t } = useMessages("platform");
  const a = settings.assistant;
  const [provider, setProvider] = useState(ENV);
  const [model, setModel] = useState("");
  const [endpoint, setEndpoint] = useState("");
  const [maxOutputTokens, setMaxOutputTokens] = useState("");
  const [orgDailyTokens, setOrgDailyTokens] = useState("");
  const [activePerUser, setActivePerUser] = useState("");
  const key = useKeyDraft();

  useEffect(() => {
    setProvider(a.provider.source === "saved" ? a.provider.value : ENV);
    setModel(draft(a.model));
    setEndpoint(draft(a.endpoint));
    setMaxOutputTokens(draft(a.maxOutputTokens));
    setOrgDailyTokens(draft(a.orgDailyTokens));
    setActivePerUser(draft(a.activePerUser));
    key.reset();
  }, [a, key.reset]);

  const input: SavePlatformSettingsInput = {
    group: "assistant",
    provider: provider === ENV ? null : (provider as (typeof ASSISTANT_PROVIDERS)[number]),
    model: text(model),
    endpoint: text(endpoint),
    maxOutputTokens: whole(maxOutputTokens),
    orgDailyTokens: whole(orgDailyTokens),
    activePerUser: whole(activePerUser),
    ...key.patch("apiKey"),
  };

  return (
    <Section
      group="assistant"
      title={t("platform.settings.assistant.title")}
      description={t("platform.settings.assistant.description")}
      updatedAt={a.updatedAt}
      input={input}
    >
      <ProviderField
        id="settings-assistant-provider"
        label={t("platform.settings.assistant.provider")}
        providers={ASSISTANT_PROVIDERS}
        setting={a.provider}
        value={provider}
        onChange={setProvider}
      />
      <KeyField
        id="settings-assistant-key"
        label={t("platform.settings.assistant.apiKey")}
        setting={a.apiKey}
        canStore={settings.canStoreSecrets}
        draft={key}
      />
      <TextField
        id="settings-assistant-model"
        label={t("platform.settings.assistant.model")}
        hint={t("platform.settings.assistant.modelHint")}
        setting={a.model}
        value={model}
        onChange={setModel}
      />
      <TextField
        id="settings-assistant-endpoint"
        label={t("platform.settings.assistant.endpoint")}
        hint={t("platform.settings.assistant.endpointHint")}
        setting={a.endpoint}
        value={endpoint}
        onChange={setEndpoint}
      />
      <TextField
        id="settings-assistant-max-output"
        type="number"
        label={t("platform.settings.assistant.maxOutputTokens")}
        setting={a.maxOutputTokens}
        value={maxOutputTokens}
        onChange={setMaxOutputTokens}
      />
      <TextField
        id="settings-assistant-daily"
        type="number"
        label={t("platform.settings.assistant.orgDailyTokens")}
        hint={t("platform.settings.assistant.orgDailyTokensHint")}
        setting={a.orgDailyTokens}
        value={orgDailyTokens}
        onChange={setOrgDailyTokens}
      />
      <TextField
        id="settings-assistant-active"
        type="number"
        label={t("platform.settings.assistant.activePerUser")}
        setting={a.activePerUser}
        value={activePerUser}
        onChange={setActivePerUser}
      />
    </Section>
  );
}

function EmbeddingSection({ settings }: SectionProps) {
  const { t } = useMessages("platform");
  const e = settings.embedding;
  const [provider, setProvider] = useState(ENV);
  const [model, setModel] = useState("");
  const key = useKeyDraft();

  useEffect(() => {
    setProvider(e.provider.source === "saved" ? e.provider.value : ENV);
    setModel(draft(e.model));
    key.reset();
  }, [e, key.reset]);

  const input: SavePlatformSettingsInput = {
    group: "embedding",
    provider: provider === ENV ? null : (provider as (typeof EMBEDDING_PROVIDERS)[number]),
    model: text(model),
    ...key.patch("apiKey"),
  };

  return (
    <Section
      group="embedding"
      title={t("platform.settings.embedding.title")}
      description={t("platform.settings.embedding.description")}
      updatedAt={e.updatedAt}
      input={input}
    >
      <Callout tone="warning">{t("platform.settings.embedding.reindex")}</Callout>
      <ProviderField
        id="settings-embedding-provider"
        label={t("platform.settings.embedding.provider")}
        providers={EMBEDDING_PROVIDERS}
        setting={e.provider}
        value={provider}
        onChange={setProvider}
      />
      <KeyField
        id="settings-embedding-key"
        label={t("platform.settings.embedding.apiKey")}
        setting={e.apiKey}
        canStore={settings.canStoreSecrets}
        draft={key}
      />
      <TextField
        id="settings-embedding-model"
        label={t("platform.settings.embedding.model")}
        setting={e.model}
        value={model}
        onChange={setModel}
      />
    </Section>
  );
}

function GoogleSection({ settings }: SectionProps) {
  const { t } = useMessages("platform");
  const g = settings.googleAuth;
  const [clientId, setClientId] = useState("");
  const secret = useKeyDraft();

  useEffect(() => {
    setClientId(draft(g.clientId));
    secret.reset();
  }, [g, secret.reset]);

  const input: SavePlatformSettingsInput = {
    group: "google_auth",
    clientId: text(clientId),
    ...secret.patch("clientSecret"),
  };

  return (
    <Section
      group="google_auth"
      title={t("platform.settings.google.title")}
      description={t("platform.settings.google.description")}
      updatedAt={g.updatedAt}
      input={input}
    >
      <TextField
        id="settings-google-client-id"
        label={t("platform.settings.google.clientId")}
        setting={g.clientId}
        value={clientId}
        onChange={setClientId}
      />
      <KeyField
        id="settings-google-secret"
        label={t("platform.settings.google.clientSecret")}
        setting={g.clientSecret}
        canStore={settings.canStoreSecrets}
        draft={secret}
      />
    </Section>
  );
}

interface SectionShellProps {
  readonly group: SavePlatformSettingsInput["group"];
  readonly title: string;
  readonly description: string;
  readonly updatedAt: Date | null;
  readonly input: SavePlatformSettingsInput;
  readonly children: ReactNode;
}

// One card: its fields, then save and reset, which only a holder of `manage` is shown.
function Section({ group, title, description, updatedAt, input, children }: SectionShellProps) {
  const { t } = useMessages("platform");
  const describe = useErrorMessage();
  const client = useApiClient();
  const canManage = useCapabilities().can("platform.settings.manage");
  const save = PlatformMutations.useSavePlatformSettings(client);
  const reset = PlatformMutations.useResetPlatformSettings(client);

  return (
    <section className="flex flex-col gap-3">
      <h2>{title}</h2>
      <p className="text-fg-muted">{description}</p>
      <fieldset disabled={!canManage} className="flex flex-col gap-3">
        {children}
      </fieldset>
      {canManage ? (
        <div className="flex gap-2">
          <Button disabled={save.isPending} onClick={() => save.mutate(input)}>
            {t("platform.settings.save")}
          </Button>
          {updatedAt ? (
            <Button
              variant="secondary"
              disabled={reset.isPending}
              onClick={() => reset.mutate({ group })}
            >
              {t("platform.settings.reset")}
            </Button>
          ) : null}
        </div>
      ) : null}
      {save.isError ? <Callout tone="danger">{describe(save.error)?.message}</Callout> : null}
      {reset.isError ? <Callout tone="danger">{describe(reset.error)?.message}</Callout> : null}
      {save.isSuccess ? <Callout tone="success">{t("platform.settings.saved")}</Callout> : null}
    </section>
  );
}

function SourceBadge({ source }: { readonly source: Source }) {
  const { t } = useMessages("platform");
  return source === "saved" ? (
    <StatusBadge tone="success">{t("platform.settings.source.saved")}</StatusBadge>
  ) : (
    <StatusBadge tone="neutral">{t("platform.settings.source.env")}</StatusBadge>
  );
}

// The value in force beside its source, so an empty field still says what applies.
const inForce = (t: Translate, setting: Setting<string | number | null>, hint?: string) =>
  [
    t("platform.settings.current", {
      value: setting.value === null ? t("platform.settings.none") : String(setting.value),
    }),
    hint,
  ]
    .filter(Boolean)
    .join(" ");

interface TextFieldProps {
  readonly id: string;
  readonly label: string;
  readonly hint?: string;
  readonly type?: "text" | "number";
  readonly setting: Setting<string | number | null>;
  readonly value: string;
  readonly onChange: (value: string) => void;
}

function TextField({ id, label, hint, type = "text", setting, value, onChange }: TextFieldProps) {
  const { t } = useMessages("platform");
  return (
    <div className="flex flex-col gap-1">
      <SourceBadge source={setting.source} />
      <Field label={label} htmlFor={id} hint={inForce(t, setting, hint)}>
        <Input
          id={id}
          type={type}
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </Field>
    </div>
  );
}

interface ProviderFieldProps {
  readonly id: string;
  readonly label: string;
  readonly providers: readonly string[];
  readonly setting: Setting<string>;
  readonly value: string;
  readonly onChange: (value: string) => void;
}

function ProviderField({ id, label, providers, setting, value, onChange }: ProviderFieldProps) {
  const { t } = useMessages("platform");
  const name = (provider: string) =>
    t(`platform.settings.provider.${provider}` as "platform.settings.provider.none");
  return (
    <div className="flex flex-col gap-1">
      <SourceBadge source={setting.source} />
      <Field
        label={label}
        htmlFor={id}
        hint={inForce(t, { ...setting, value: name(setting.value) })}
      >
        <Select
          id={id}
          label={label}
          value={value}
          onValueChange={onChange}
          options={[
            { value: ENV, label: t("platform.settings.useEnv") },
            ...providers.map((provider) => ({ value: provider, label: name(provider) })),
          ]}
        />
      </Field>
    </div>
  );
}

interface KeyDraft {
  readonly value: string;
  readonly clear: boolean;
  readonly setValue: (value: string) => void;
  readonly toggleClear: () => void;
  readonly reset: () => void;
  readonly patch: <F extends string>(field: F) => Partial<Record<F, string | null>>;
}

// Absent keeps the stored key, null clears it, a string replaces it.
function useKeyDraft(): KeyDraft {
  const [value, setValue] = useState("");
  const [clear, setClear] = useState(false);
  const [reset] = useState(() => () => {
    setValue("");
    setClear(false);
  });
  return {
    value,
    clear,
    setValue: (next) => {
      setValue(next);
      setClear(false);
    },
    toggleClear: () => setClear((was) => !was),
    reset,
    patch: <F extends string>(field: F) =>
      (clear ? { [field]: null } : value.trim() ? { [field]: value.trim() } : {}) as Partial<
        Record<F, string | null>
      >,
  };
}

interface KeyFieldProps {
  readonly id: string;
  readonly label: string;
  readonly setting: { readonly set: boolean; readonly source: Source };
  readonly canStore: boolean;
  readonly draft: KeyDraft;
}

function KeyField({ id, label, setting, canStore, draft: key }: KeyFieldProps) {
  const { t } = useMessages("platform");
  return (
    <div className="flex flex-col gap-1">
      <SourceBadge source={setting.source} />
      <Field
        label={label}
        htmlFor={id}
        hint={setting.set ? t("platform.settings.keySet") : t("platform.settings.keyUnset")}
      >
        <Input
          id={id}
          type="password"
          autoComplete="new-password"
          disabled={!canStore}
          value={key.value}
          onChange={(event) => key.setValue(event.target.value)}
        />
      </Field>
      {setting.source === "saved" ? (
        <Button variant="secondary" aria-pressed={key.clear} onClick={key.toggleClear}>
          {key.clear ? t("platform.settings.keepKey") : t("platform.settings.clearKey")}
        </Button>
      ) : null}
    </div>
  );
}
