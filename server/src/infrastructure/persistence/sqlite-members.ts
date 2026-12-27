import type { MemberDirectory, MemberGateway, MemberSummary } from "../../accounts/application/ports.ts";
import type { Member } from "../../accounts/domain/member.ts";
import type { Db } from "./database.ts";
import { fromFlag, toFlag } from "./sqlite-values.ts";

interface MemberRow {
  id: string;
  name: string;
  email: string;
  is_admin: number;
}

interface MemberSummaryRow extends MemberRow {
  last_saved_at: number | null;
}

export class SqliteMembers implements MemberGateway, MemberDirectory {
  readonly #db: Db;

  constructor(db: Db) {
    this.#db = db;
  }

  find(id: string): Member | undefined {
    const row = this.#db.prepare("SELECT * FROM members WHERE id = ?").get(id) as MemberRow | undefined;
    return row && memberFrom(row);
  }

  hasEmail(email: string): boolean {
    return this.#db.prepare("SELECT 1 FROM members WHERE email = ?").get(email) !== undefined;
  }

  hasAdmin(): boolean {
    return this.#db.prepare("SELECT 1 FROM members WHERE is_admin = 1").get() !== undefined;
  }

  add(member: Member, joinedAt: number): void {
    this.#db
      .prepare("INSERT INTO members (id, name, email, is_admin, created_at) VALUES (?, ?, ?, ?, ?)")
      .run(member.id, member.name, member.email, toFlag(member.isAdmin), joinedAt);
  }

  update(member: Member): void {
    this.#db
      .prepare("UPDATE members SET name = ?, email = ?, is_admin = ? WHERE id = ?")
      .run(member.name, member.email, toFlag(member.isAdmin), member.id);
  }

  remove(id: string): void {
    this.#db.prepare("DELETE FROM members WHERE id = ?").run(id);
  }

  list(): MemberSummary[] {
    const rows = this.#db
      .prepare(
        `SELECT members.*, collections.updated_at AS last_saved_at
         FROM members LEFT JOIN collections ON collections.member_id = members.id
         ORDER BY name COLLATE NOCASE`
      )
      .all() as MemberSummaryRow[];
    return rows.map((row) => ({ ...memberFrom(row), lastSavedAt: row.last_saved_at ?? undefined }));
  }
}

function memberFrom(row: MemberRow): Member {
  return { id: row.id, name: row.name, email: row.email, isAdmin: fromFlag(row.is_admin) };
}
