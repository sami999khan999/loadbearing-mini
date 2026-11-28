CREATE TABLE "platform_settings" (
	"group" text PRIMARY KEY NOT NULL,
	"values" jsonb NOT NULL,
	"secret_ciphertext" text,
	"updated_at" timestamp (3) with time zone NOT NULL,
	"updated_by" uuid NOT NULL,
	CONSTRAINT "platform_settings_group_ck" CHECK ("platform_settings"."group" in ('assistant', 'embedding', 'google_auth'))
);
