import { Uuid } from "@loadbearing/core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PlatformSettingsRecord } from "../../src/import.js";
import type { Database } from "../../src/pg/primitive/index.js";
import { DatabaseCluster } from "../../src/pg/primitive/index.js";
import { PgPlatformSettingsRepository } from "../../src/pg/repository/index.js";
import { ShardScope, TransactionScope } from "../../src/pg/transaction/index.js";
import { openDatabase } from "../support/database.js";

let database: Database;
let settings: PgPlatformSettingsRepository;

beforeAll(() => {
  database = openDatabase();
  settings = new PgPlatformSettingsRepository(
    DatabaseCluster.single(database),
    new TransactionScope(),
    new ShardScope(),
  );
});

afterAll(async () => {
  await database.close();
});

describe("PgPlatformSettingsRepository", () => {
  // The table is deployment-wide, so whatever the local Settings page saved is put back.
  it("saves a group with its jsonb values, overwrites it in place, and deletes it", async () => {
    const before = (await settings.findAll()).find((row) => row.group === "assistant");
    const row: PlatformSettingsRecord = {
      group: "assistant",
      values: {
        provider: "openrouter",
        model: "anthropic/claude-sonnet-5.5",
        endpoint: null,
        maxOutputTokens: null,
        orgDailyTokens: 50_000,
        activePerUser: null,
      },
      secretCiphertext: "v1.a.b.c",
      updatedAt: new Date("2026-11-28T00:00:00.000Z"),
      updatedBy: Uuid.v7() as never,
    };
    try {
      await settings.save(row);
      await settings.save({ ...row, values: { ...row.values, orgDailyTokens: 0 } });

      const saved = (await settings.findAll()).filter((found) => found.group === "assistant");
      expect(saved).toHaveLength(1);
      expect(saved[0]).toMatchObject({
        values: { provider: "openrouter", orgDailyTokens: 0, endpoint: null },
        secretCiphertext: "v1.a.b.c",
      });

      await settings.delete("assistant");
      expect((await settings.findAll()).some((found) => found.group === "assistant")).toBe(false);
    } finally {
      if (before) await settings.save(before);
      else await settings.delete("assistant");
    }
  });
});
