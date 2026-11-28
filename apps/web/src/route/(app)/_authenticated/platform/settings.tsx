import { createFileRoute } from "@tanstack/react-router";
import {
  type ClientNamespace,
  PLATFORM_ROUTE_PERMISSION,
  PlatformSettingsForm,
  useMessages,
} from "~/import.js";
import { RouteGuard } from "~/route/-guard.js";

const MESSAGES = ["platform"] as const satisfies readonly ClientNamespace[];

export const Route = createFileRoute("/(app)/_authenticated/platform/settings")({
  beforeLoad: RouteGuard.requirePermission(PLATFORM_ROUTE_PERMISSION.settings),
  staticData: { messages: MESSAGES },
  loader: ({ context }) => context.messages.ensure(MESSAGES),
  component: PlatformSettings,
});

function PlatformSettings() {
  const { t } = useMessages("platform");

  return (
    <main>
      <h1>{t("platform.settings.title")}</h1>
      <p>{t("platform.settings.description")}</p>
      <PlatformSettingsForm />
    </main>
  );
}
