import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
  type AuthenticationResponseJSON,
  type RegistrationResponseJSON,
} from "@simplewebauthn/server";
import { isoBase64URL, isoUint8Array } from "@simplewebauthn/server/helpers";
import { randomUUID } from "node:crypto";
import type { Db } from "./database.ts";
import { Problem } from "./problem.ts";

const APP_NAME = "Comics";
/** Long enough to use Face ID; short enough that a stale answer is refused. */
const CEREMONY_MS = 5 * 60_000;

export interface PasskeyAnswer {
  ceremonyId: string;
  response: { id: string; [field: string]: unknown };
}

export interface PasskeyOwner {
  memberId: string;
  name: string;
  email: string;
}

export interface NewPasskey {
  credentialId: string;
  memberId: string;
  publicKey: string;
  counter: number;
  transports: string;
}

type Purpose = "sign-in" | "join" | "link";

interface CeremonyRow {
  purpose: string;
  member_id: string | null;
  challenge: string;
  expires_at: number;
}

/** Passkey prompts and their answers. Each challenge is kept in the database and can be answered only once. */
export class Passkeys {
  readonly #db: Db;
  readonly #site: { host: string; origin: string };
  readonly #now: () => number;

  constructor(db: Db, site: { host: string; origin: string }, now: () => number) {
    this.#db = db;
    this.#site = site;
    this.#now = now;
  }

  async askToRegister(owner: PasskeyOwner, purpose: "join" | "link") {
    const options = await generateRegistrationOptions({
      rpName: APP_NAME,
      rpID: this.#site.host,
      userID: isoUint8Array.fromUTF8String(owner.memberId),
      userName: owner.email,
      userDisplayName: owner.name,
      attestationType: "none",
      // Discoverable, so signing in needs no email; and always verified by Face ID, Touch ID or a passcode.
      authenticatorSelection: { residentKey: "required", userVerification: "required" },
    });
    return { ceremonyId: this.#remember(purpose, options.challenge, owner.memberId), options };
  }

  async askToSignIn() {
    const options = await generateAuthenticationOptions({ rpID: this.#site.host, userVerification: "required" });
    return { ceremonyId: this.#remember("sign-in", options.challenge, null), options };
  }

  /** Checks a new passkey. It belongs to the member its prompt was made for. */
  async register(answer: PasskeyAnswer, purpose: "join" | "link"): Promise<NewPasskey> {
    const ceremony = this.#spend(answer.ceremonyId, purpose);
    const result = await notAcceptedWhenThrown(() =>
      verifyRegistrationResponse({
        ...this.#expected(ceremony.challenge),
        response: answer.response as unknown as RegistrationResponseJSON,
      })
    );
    if (!result.verified || !ceremony.member_id) throw notAccepted();
    const { id, publicKey, counter, transports } = result.registrationInfo.credential;
    return {
      credentialId: id,
      memberId: ceremony.member_id,
      publicKey: isoBase64URL.fromBuffer(publicKey),
      counter,
      transports: (transports ?? []).join(","),
    };
  }

  /** The member whose passkey signed. */
  async signIn(answer: PasskeyAnswer): Promise<string> {
    const { challenge } = this.#spend(answer.ceremonyId, "sign-in");
    const row = this.#db.prepare("SELECT * FROM passkeys WHERE credential_id = ?").get(answer.response.id) as
      | { credential_id: string; member_id: string; public_key: string; counter: number; transports: string }
      | undefined;
    if (!row) throw new Problem(401, "That passkey is no longer in use here. Ask the admin for a new passkey link.");
    const result = await notAcceptedWhenThrown(() =>
      verifyAuthenticationResponse({
        ...this.#expected(challenge),
        response: answer.response as unknown as AuthenticationResponseJSON,
        credential: {
          id: row.credential_id,
          publicKey: isoBase64URL.toBuffer(row.public_key),
          counter: row.counter,
          transports: row.transports.split(",").filter(Boolean) as never,
        },
      })
    );
    if (!result.verified) throw notAccepted();
    this.#db
      .prepare("UPDATE passkeys SET counter = ? WHERE credential_id = ?")
      .run(result.authenticationInfo.newCounter, row.credential_id);
    return row.member_id;
  }

  add(passkey: NewPasskey): void {
    this.#db
      .prepare(
        `INSERT INTO passkeys (credential_id, member_id, public_key, counter, transports)
         VALUES (@credentialId, @memberId, @publicKey, @counter, @transports)`
      )
      .run(passkey);
  }

  #expected(challenge: string) {
    return {
      expectedChallenge: challenge,
      expectedOrigin: this.#site.origin,
      expectedRPID: this.#site.host,
      requireUserVerification: true,
    };
  }

  #remember(purpose: Purpose, challenge: string, memberId: string | null): string {
    const now = this.#now();
    const id = randomUUID();
    this.#db.prepare("DELETE FROM ceremonies WHERE expires_at <= ?").run(now);
    this.#db
      .prepare("INSERT INTO ceremonies (id, purpose, member_id, challenge, expires_at) VALUES (?, ?, ?, ?, ?)")
      .run(id, purpose, memberId, challenge, now + CEREMONY_MS);
    return id;
  }

  /** Deleting and reading in one statement means two answers can never share a challenge. */
  #spend(id: string, purpose: Purpose): CeremonyRow {
    const row = this.#db.prepare("DELETE FROM ceremonies WHERE id = ? AND purpose = ? RETURNING *").get(id, purpose) as
      | CeremonyRow
      | undefined;
    if (!row || row.expires_at <= this.#now()) throw new Problem(410, "That took too long. Please try again.");
    return row;
  }
}

function notAccepted(): Problem {
  return new Problem(401, "That passkey was not accepted. Please try again.");
}

async function notAcceptedWhenThrown<T>(check: () => Promise<T>): Promise<T> {
  try {
    return await check();
  } catch (error) {
    console.warn(`Passkey not accepted: ${error instanceof Error ? error.message : error}`);
    throw notAccepted();
  }
}
