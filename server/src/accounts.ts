import { createHash, randomBytes, randomUUID } from "node:crypto";
import type { Db } from "./database.ts";
import type { PasskeyAnswer, Passkeys } from "./passkeys.ts";
import { Problem } from "./problem.ts";

const DAY_MS = 24 * 60 * 60_000;
/** Sliding: every use pushes the expiry this far ahead again. */
const SESSION_MS = 180 * DAY_MS;
const LINK_MS = 7 * DAY_MS;

export interface Member {
  id: string;
  name: string;
  email: string;
  isAdmin: boolean;
}

export interface Session {
  token: string;
  expiresAt: number;
}

export interface IssuedLink {
  url: string;
  expiresAt: number;
}

interface MemberRow {
  id: string;
  name: string;
  email: string;
  is_admin: number;
}

interface InviteRow {
  id: string;
  name: string;
  makes_admin: number;
  expires_at: number;
}

interface LinkRow {
  token_hash: string;
  member_id: string;
  replaces: number;
  expires_at: number;
}

export class Accounts {
  readonly #db: Db;
  readonly #passkeys: Passkeys;
  readonly #appOrigin: string;
  readonly #now: () => number;

  constructor(db: Db, passkeys: Passkeys, appOrigin: string, now: () => number) {
    this.#db = db;
    this.#passkeys = passkeys;
    this.#appOrigin = appOrigin;
    this.#now = now;
  }

  // Sessions

  async signIn(answer: PasskeyAnswer): Promise<{ member: Member; session: Session }> {
    const memberId = await this.#passkeys.signIn(answer);
    return { member: this.#member(memberId), session: this.#startSession(memberId) };
  }

  /** The signed-in member, with their session's expiry pushed ahead. */
  admit(token: string): { member: Member; session: Session } {
    const expiresAt = this.#now() + SESSION_MS;
    const row = this.#db
      .prepare("UPDATE sessions SET expires_at = ? WHERE token_hash = ? AND expires_at > ? RETURNING member_id")
      .get(expiresAt, hashOf(token), this.#now()) as { member_id: string } | undefined;
    if (!row) throw new Problem(401, "You are signed out.");
    return { member: this.#member(row.member_id), session: { token, expiresAt } };
  }

  signOut(token: string): void {
    this.#db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashOf(token));
  }

  // Joining by invite

  previewInvite(token: string): { name: string; isAdmin: boolean } {
    const invite = this.#openInvite(token);
    return { name: invite.name, isAdmin: invite.makes_admin === 1 };
  }

  askToJoin(token: string, joiner: { name: string; email: string }) {
    this.#openInvite(token);
    this.#refuseTakenEmail(joiner.email);
    return this.#passkeys.askToRegister({ ...joiner, memberId: randomUUID() }, "join");
  }

  async join(token: string, joiner: { name: string; email: string }, answer: PasskeyAnswer) {
    this.#openInvite(token);
    const passkey = await this.#passkeys.register(answer, "join");
    return this.#db.transaction(() => {
      // Checked again here, because the invite may have been used while the passkey was being verified.
      const invite = this.#openInvite(token);
      this.#refuseTakenEmail(joiner.email);
      this.#db
        .prepare("INSERT INTO members (id, name, email, is_admin, created_at) VALUES (?, ?, ?, ?, ?)")
        .run(passkey.memberId, joiner.name, joiner.email, invite.makes_admin, this.#now());
      this.#passkeys.add(passkey);
      this.#db.prepare("DELETE FROM invites WHERE id = ?").run(invite.id);
      return { member: this.#member(passkey.memberId), session: this.#startSession(passkey.memberId) };
    })();
  }

  // Passkey links

  /** A link for the member's own other device: it adds a passkey and leaves the others working. */
  linkForMyDevice(memberId: string): IssuedLink {
    return this.#issuePasskeyLink(memberId, false);
  }

  previewPasskeyLink(token: string): { name: string; replaces: boolean } {
    const link = this.#openPasskeyLink(token);
    return { name: this.#member(link.member_id).name, replaces: link.replaces === 1 };
  }

  askForLinkedPasskey(token: string) {
    const { id: memberId, name, email } = this.#member(this.#openPasskeyLink(token).member_id);
    return this.#passkeys.askToRegister({ memberId, name, email }, "link");
  }

  async redeemPasskeyLink(token: string, answer: PasskeyAnswer) {
    this.#openPasskeyLink(token);
    const passkey = await this.#passkeys.register(answer, "link");
    return this.#db.transaction(() => {
      const link = this.#openPasskeyLink(token);
      if (link.member_id !== passkey.memberId) throw new Problem(403, "That passkey was made for someone else.");
      if (link.replaces) {
        this.#db.prepare("DELETE FROM passkeys WHERE member_id = ?").run(link.member_id);
        this.#db.prepare("DELETE FROM sessions WHERE member_id = ?").run(link.member_id);
      }
      this.#passkeys.add(passkey);
      this.#db.prepare("DELETE FROM passkey_links WHERE token_hash = ?").run(link.token_hash);
      return { member: this.#member(link.member_id), session: this.#startSession(link.member_id) };
    })();
  }

  // Admin

  people() {
    const members = this.#db
      .prepare(
        `SELECT id, name, email, is_admin,
                (SELECT updated_at FROM collections WHERE member_id = members.id) AS last_saved_at
         FROM members ORDER BY name COLLATE NOCASE`
      )
      .all() as (MemberRow & { last_saved_at: number | null })[];
    const invites = this.#db
      .prepare("SELECT * FROM invites WHERE expires_at > ? ORDER BY expires_at DESC")
      .all(this.#now()) as InviteRow[];
    return {
      members: members.map((row) => ({ ...memberFrom(row), lastSavedAt: row.last_saved_at })),
      invites: invites.map((row) => ({
        id: row.id,
        name: row.name,
        isAdmin: row.makes_admin === 1,
        expiresAt: row.expires_at,
      })),
    };
  }

  invite(invitee: { name: string; isAdmin: boolean }): IssuedLink {
    const token = newToken();
    return { url: this.#link("join", token), expiresAt: this.#addInvite(token, invitee) };
  }

  cancelInvite(id: string): void {
    this.#db.prepare("DELETE FROM invites WHERE id = ?").run(id);
  }

  /** For a lost or replaced device: the new passkey replaces the old ones and signs out everywhere else. */
  replacementLink(memberId: string): IssuedLink {
    this.#member(memberId);
    return this.#issuePasskeyLink(memberId, true);
  }

  setAdmin(actorId: string, memberId: string, isAdmin: boolean): void {
    if (actorId === memberId) throw new Problem(409, "Another admin has to change your own admin rights.");
    this.#member(memberId);
    this.#db.prepare("UPDATE members SET is_admin = ? WHERE id = ?").run(isAdmin ? 1 : 0, memberId);
  }

  /** Removes the person along with their collection, passkeys and sessions. */
  removeMember(actorId: string, memberId: string): void {
    if (actorId === memberId) throw new Problem(409, "You cannot remove yourself.");
    this.#member(memberId);
    this.#db.prepare("DELETE FROM members WHERE id = ?").run(memberId);
  }

  /** The deployment's own invite for its first admin. Does nothing once there is an admin, so restarts are safe. */
  addFirstAdminInvite(token: string): void {
    if (this.#db.prepare("SELECT 1 FROM members WHERE is_admin = 1").get()) return;
    this.#db.prepare("DELETE FROM invites WHERE token_hash = ?").run(hashOf(token));
    this.#addInvite(token, { name: "", isAdmin: true });
  }

  #addInvite(token: string, invitee: { name: string; isAdmin: boolean }): number {
    const expiresAt = this.#now() + LINK_MS;
    this.#db
      .prepare("INSERT INTO invites (id, token_hash, name, makes_admin, expires_at) VALUES (?, ?, ?, ?, ?)")
      .run(randomUUID(), hashOf(token), invitee.name, invitee.isAdmin ? 1 : 0, expiresAt);
    return expiresAt;
  }

  /** Only a member's newest link works. */
  #issuePasskeyLink(memberId: string, replaces: boolean): IssuedLink {
    const token = newToken();
    const expiresAt = this.#now() + LINK_MS;
    this.#db.transaction(() => {
      this.#db.prepare("DELETE FROM passkey_links WHERE member_id = ?").run(memberId);
      this.#db
        .prepare("INSERT INTO passkey_links (token_hash, member_id, replaces, expires_at) VALUES (?, ?, ?, ?)")
        .run(hashOf(token), memberId, replaces ? 1 : 0, expiresAt);
    })();
    return { url: this.#link("passkey", token), expiresAt };
  }

  #link(page: "join" | "passkey", token: string): string {
    return `${this.#appOrigin}/${page}/${token}`;
  }

  #startSession(memberId: string): Session {
    const session = { token: newToken(), expiresAt: this.#now() + SESSION_MS };
    this.#db.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(this.#now());
    this.#db
      .prepare("INSERT INTO sessions (token_hash, member_id, expires_at) VALUES (?, ?, ?)")
      .run(hashOf(session.token), memberId, session.expiresAt);
    return session;
  }

  #member(id: string): Member {
    const row = this.#db.prepare("SELECT * FROM members WHERE id = ?").get(id) as MemberRow | undefined;
    if (!row) throw new Problem(404, "There is no such person.");
    return memberFrom(row);
  }

  #openInvite(token: string): InviteRow {
    const row = this.#db
      .prepare("SELECT * FROM invites WHERE token_hash = ? AND expires_at > ?")
      .get(hashOf(token), this.#now()) as InviteRow | undefined;
    if (!row) throw new Problem(410, "This invite has expired or was already used. Ask for a new one.");
    return row;
  }

  #openPasskeyLink(token: string): LinkRow {
    const row = this.#db
      .prepare("SELECT * FROM passkey_links WHERE token_hash = ? AND expires_at > ?")
      .get(hashOf(token), this.#now()) as LinkRow | undefined;
    if (!row) throw new Problem(410, "This link has expired or was already used. Ask for a new one.");
    return row;
  }

  #refuseTakenEmail(email: string): void {
    if (this.#db.prepare("SELECT 1 FROM members WHERE email = ?").get(email)) {
      throw new Problem(409, "That email already has an account. Sign in instead.");
    }
  }
}

function memberFrom(row: MemberRow): Member {
  return { id: row.id, name: row.name, email: row.email, isAdmin: row.is_admin === 1 };
}

function newToken(): string {
  return randomBytes(32).toString("base64url");
}

/** Tokens are 256 random bits, so a plain digest is enough to make a stolen table useless. */
function hashOf(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
