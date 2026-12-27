import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import type { UnitOfWork } from "../../shared/application/ports.ts";
import { SECOND_MS } from "../../shared/domain/durations.constants.ts";
import { MIGRATIONS } from "./migrations.ts";

export type Db = Database.Database;

const DATABASE_FILE = "comics.db";
const BUSY_TIMEOUT_SECONDS = 5;
const BUSY_TIMEOUT_MS = BUSY_TIMEOUT_SECONDS * SECOND_MS;

export function openDatabase(dataDir: string): Db {
  mkdirSync(dataDir, { recursive: true });
  const db = new Database(join(dataDir, DATABASE_FILE));
  db.pragma(`busy_timeout = ${BUSY_TIMEOUT_MS}`);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  migrate(db);
  return db;
}

function migrate(db: Db): void {
  const version = db.pragma("user_version", { simple: true }) as number;
  if (version > MIGRATIONS.length) throw new Error(`${DATABASE_FILE} was written by a newer version of this server`);
  MIGRATIONS.slice(version).forEach((migration, index) => {
    const nextVersion = version + index + 1;
    db.transaction(() => {
      db.exec(migration);
      db.pragma(`user_version = ${nextVersion}`);
    }).immediate();
  });
}

export class SqliteUnitOfWork implements UnitOfWork {
  readonly #db: Db;

  constructor(db: Db) {
    this.#db = db;
  }

  run<T>(work: () => T): T {
    return this.#db.transaction(work).immediate();
  }
}
