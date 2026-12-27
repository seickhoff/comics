import type { CeremonyGateway } from "../../accounts/application/ports.ts";
import type { Ceremony, CeremonyPurpose } from "../../accounts/domain/ceremony.ts";
import type { Db } from "./database.ts";

export class SqliteCeremonies implements CeremonyGateway {
  readonly #db: Db;

  constructor(db: Db) {
    this.#db = db;
  }

  add(ceremony: Ceremony): void {
    this.#db
      .prepare(
        `INSERT INTO ceremonies (id, purpose, member_id, challenge, expires_at)
         VALUES (@id, @purpose, @memberId, @challenge, @expiresAt)`
      )
      .run(ceremony);
  }

  take(id: string, purpose: CeremonyPurpose): Ceremony | undefined {
    return this.#db
      .prepare(
        `DELETE FROM ceremonies WHERE id = ? AND purpose = ?
         RETURNING id, purpose, member_id AS memberId, challenge, expires_at AS expiresAt`
      )
      .get(id, purpose) as Ceremony | undefined;
  }

  removeExpired(now: number): void {
    this.#db.prepare("DELETE FROM ceremonies WHERE expires_at <= ?").run(now);
  }
}
