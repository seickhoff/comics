import type { PasskeyLinkGateway } from "../../accounts/application/ports.ts";
import { PASSKEY_LINK, replacesDevices, type PasskeyLink } from "../../accounts/domain/links.ts";
import type { Db } from "./database.ts";
import { fromFlag, hashOf, toFlag } from "./sqlite-values.ts";

interface PasskeyLinkRow {
  member_id: string;
  replaces: number;
  expires_at: number;
}

export class SqlitePasskeyLinks implements PasskeyLinkGateway {
  readonly #db: Db;

  constructor(db: Db) {
    this.#db = db;
  }

  findOpen(token: string, now: number): PasskeyLink | undefined {
    const row = this.#db
      .prepare("SELECT * FROM passkey_links WHERE token_hash = ? AND expires_at > ?")
      .get(hashOf(token), now) as PasskeyLinkRow | undefined;
    return row && linkFrom(row);
  }

  replace(token: string, link: PasskeyLink): void {
    this.#db.transaction(() => {
      this.#db.prepare("DELETE FROM passkey_links WHERE member_id = ?").run(link.memberId);
      this.#db
        .prepare("INSERT INTO passkey_links (token_hash, member_id, replaces, expires_at) VALUES (?, ?, ?, ?)")
        .run(hashOf(token), link.memberId, toFlag(replacesDevices(link)), link.expiresAt);
    })();
  }

  remove(token: string): void {
    this.#db.prepare("DELETE FROM passkey_links WHERE token_hash = ?").run(hashOf(token));
  }
}

function linkFrom(row: PasskeyLinkRow): PasskeyLink {
  const kind = fromFlag(row.replaces) ? PASSKEY_LINK.replacesDevices : PASSKEY_LINK.addsDevice;
  return { memberId: row.member_id, kind, expiresAt: row.expires_at };
}
