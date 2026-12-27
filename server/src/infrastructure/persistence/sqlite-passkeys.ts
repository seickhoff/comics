import type { Passkey, PasskeyGateway } from "../../accounts/application/ports.ts";
import type { Db } from "./database.ts";

const TRANSPORT_SEPARATOR = ",";

interface PasskeyRow {
  credential_id: string;
  member_id: string;
  public_key: string;
  counter: number;
  transports: string;
}

export class SqlitePasskeys implements PasskeyGateway {
  readonly #db: Db;

  constructor(db: Db) {
    this.#db = db;
  }

  find(credentialId: string): Passkey | undefined {
    const row = this.#db.prepare("SELECT * FROM passkeys WHERE credential_id = ?").get(credentialId) as
      | PasskeyRow
      | undefined;
    return row && passkeyFrom(row);
  }

  add(passkey: Passkey): void {
    this.#db
      .prepare(
        `INSERT INTO passkeys (credential_id, member_id, public_key, counter, transports)
         VALUES (@credentialId, @memberId, @publicKey, @counter, @transports)`
      )
      .run({ ...passkey, transports: passkey.transports.join(TRANSPORT_SEPARATOR) });
  }

  updateCounter(credentialId: string, counter: number): void {
    this.#db.prepare("UPDATE passkeys SET counter = ? WHERE credential_id = ?").run(counter, credentialId);
  }

  removeAllOf(memberId: string): void {
    this.#db.prepare("DELETE FROM passkeys WHERE member_id = ?").run(memberId);
  }
}

function passkeyFrom(row: PasskeyRow): Passkey {
  return {
    credentialId: row.credential_id,
    memberId: row.member_id,
    publicKey: row.public_key,
    counter: row.counter,
    transports: row.transports.split(TRANSPORT_SEPARATOR).filter(Boolean),
  };
}
