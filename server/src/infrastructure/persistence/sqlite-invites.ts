import type { InviteGateway } from "../../accounts/application/ports.ts";
import type { Invite } from "../../accounts/domain/links.ts";
import type { Db } from "./database.ts";
import { fromFlag, hashOf, toFlag } from "./sqlite-values.ts";

interface InviteRow {
  id: string;
  name: string;
  makes_admin: number;
  expires_at: number;
}

export class SqliteInvites implements InviteGateway {
  readonly #db: Db;

  constructor(db: Db) {
    this.#db = db;
  }

  findOpen(token: string, now: number): Invite | undefined {
    const row = this.#db
      .prepare("SELECT * FROM invites WHERE token_hash = ? AND expires_at > ?")
      .get(hashOf(token), now) as InviteRow | undefined;
    return row && inviteFrom(row);
  }

  listOpen(now: number): Invite[] {
    const rows = this.#db
      .prepare("SELECT * FROM invites WHERE expires_at > ? ORDER BY expires_at DESC")
      .all(now) as InviteRow[];
    return rows.map(inviteFrom);
  }

  add(token: string, invite: Invite): void {
    this.#db
      .prepare("INSERT INTO invites (id, token_hash, name, makes_admin, expires_at) VALUES (?, ?, ?, ?, ?)")
      .run(invite.id, hashOf(token), invite.name, toFlag(invite.isAdmin), invite.expiresAt);
  }

  remove(id: string): void {
    this.#db.prepare("DELETE FROM invites WHERE id = ?").run(id);
  }

  removeByToken(token: string): void {
    this.#db.prepare("DELETE FROM invites WHERE token_hash = ?").run(hashOf(token));
  }
}

function inviteFrom(row: InviteRow): Invite {
  return { id: row.id, name: row.name, isAdmin: fromFlag(row.makes_admin), expiresAt: row.expires_at };
}
