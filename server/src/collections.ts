import type { Db } from "./database.ts";

export interface StoredCollection {
  /** Goes up by one on every save. 0 means nothing has been saved yet. */
  revision: number;
  document: unknown;
}

export type SaveResult = { saved: true; revision: number } | { saved: false; revision: number };

/** One collection per member, kept as the web app's own JSON document. */
export class Collections {
  readonly #db: Db;
  readonly #now: () => number;

  constructor(db: Db, now: () => number) {
    this.#db = db;
    this.#now = now;
  }

  revisionOf(memberId: string): number {
    const row = this.#db.prepare("SELECT revision FROM collections WHERE member_id = ?").get(memberId) as
      | { revision: number }
      | undefined;
    return row?.revision ?? 0;
  }

  load(memberId: string): StoredCollection {
    const row = this.#db.prepare("SELECT revision, document FROM collections WHERE member_id = ?").get(memberId) as
      | { revision: number; document: string }
      | undefined;
    return row ? { revision: row.revision, document: JSON.parse(row.document) } : { revision: 0, document: null };
  }

  /** Saves only over the revision the device started from, so an out-of-date device cannot undo newer edits. */
  save(memberId: string, baseRevision: number, document: object): SaveResult {
    return this.#db
      .transaction((): SaveResult => {
        const current = this.revisionOf(memberId);
        if (current !== baseRevision) return { saved: false, revision: current };
        const revision = current + 1;
        this.#db
          .prepare(
            `INSERT INTO collections (member_id, revision, document, updated_at) VALUES (?, ?, ?, ?)
             ON CONFLICT (member_id) DO UPDATE
             SET revision = excluded.revision, document = excluded.document, updated_at = excluded.updated_at`
          )
          .run(memberId, revision, JSON.stringify(document), this.#now());
        return { saved: true, revision };
      })
      .immediate();
  }
}
