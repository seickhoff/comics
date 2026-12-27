import type { CollectionGateway, CollectionRecord } from "../../collections/application/ports.ts";
import { NEVER_SAVED, type StoredCollection } from "../../collections/domain/collection.ts";
import type { Db } from "./database.ts";

export class SqliteCollections implements CollectionGateway {
  readonly #db: Db;

  constructor(db: Db) {
    this.#db = db;
  }

  load(memberId: string): StoredCollection {
    const row = this.#db.prepare("SELECT revision, document FROM collections WHERE member_id = ?").get(memberId) as
      | { revision: number; document: string }
      | undefined;
    return row ? { revision: row.revision, document: JSON.parse(row.document) } : NEVER_SAVED;
  }

  revisionOf(memberId: string): number {
    const row = this.#db.prepare("SELECT revision FROM collections WHERE member_id = ?").get(memberId) as
      | { revision: number }
      | undefined;
    return (row ?? NEVER_SAVED).revision;
  }

  save(record: CollectionRecord): void {
    this.#db
      .prepare(
        `INSERT INTO collections (member_id, revision, document, updated_at)
         VALUES (@memberId, @revision, @document, @savedAt)
         ON CONFLICT (member_id) DO UPDATE
         SET revision = excluded.revision, document = excluded.document, updated_at = excluded.updated_at`
      )
      .run({ ...record, document: JSON.stringify(record.document) });
  }
}
