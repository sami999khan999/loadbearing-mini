import {
  eq,
  type Placement,
  type PlatformSettingsGroup,
  type PlatformSettingsRecord,
  type PlatformSettingsRepository,
} from "../../import.js";
import { BaseRepository } from "../primitive/index.js";
import { platformSettings } from "../schema/index.js";

export class PgPlatformSettingsRepository
  extends BaseRepository
  implements PlatformSettingsRepository
{
  // Read by every web and worker process before it knows any tenant.
  protected override readonly placement: Placement = "catalog";

  public async findAll(): Promise<readonly PlatformSettingsRecord[]> {
    const rows = await this.db.select().from(platformSettings);
    // `values` is jsonb written only by `save` below, from a record of the same group.
    return rows as unknown as PlatformSettingsRecord[];
  }

  public async save(record: PlatformSettingsRecord): Promise<void> {
    const row = {
      group: record.group,
      values: { ...record.values } as Record<string, unknown>,
      secretCiphertext: record.secretCiphertext,
      updatedAt: record.updatedAt,
      updatedBy: record.updatedBy,
    };
    const { group, ...rest } = row;
    await this.db
      .insert(platformSettings)
      .values(row)
      .onConflictDoUpdate({ target: platformSettings.group, set: rest });
  }

  public async delete(group: PlatformSettingsGroup): Promise<void> {
    await this.db.delete(platformSettings).where(eq(platformSettings.group, group));
  }
}
