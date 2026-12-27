import type { SessionGateway } from "../../accounts/application/ports.ts";
import type { Session } from "../../accounts/domain/session.ts";
import type { Db } from "./database.ts";
import { hashOf } from "./sqlite-values.ts";

export class SqliteSessions implements SessionGateway {
  readonly #db: Db;

  constructor(db: Db) {
    this.#db = db;
  }

  add({ token, expiresAt }: Session, memberId: string): void {
    this.#db
      .prepare("INSERT INTO sessions (token_hash, member_id, expires_at) VALUES (?, ?, ?)")
      .run(hashOf(token), memberId, expiresAt);
  }

  extend({ token, expiresAt }: Session, now: number): { memberId: string } | undefined {
    return this.#db
      .prepare(
        `UPDATE sessions SET expires_at = ? WHERE token_hash = ? AND expires_at > ?
         RETURNING member_id AS memberId`
      )
      .get(expiresAt, hashOf(token), now) as { memberId: string } | undefined;
  }

  remove(token: string): void {
    this.#db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashOf(token));
  }

  removeAllOf(memberId: string): void {
    this.#db.prepare("DELETE FROM sessions WHERE member_id = ?").run(memberId);
  }

  removeExpired(now: number): void {
    this.#db.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(now);
  }
}
