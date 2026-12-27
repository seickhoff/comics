/** Each entry moves the schema up one version. Never edit one that has shipped; add another. */
export const MIGRATIONS: readonly string[] = [
  `CREATE TABLE members (
     id TEXT PRIMARY KEY,
     name TEXT NOT NULL,
     email TEXT NOT NULL UNIQUE COLLATE NOCASE,
     is_admin INTEGER NOT NULL DEFAULT 0,
     created_at INTEGER NOT NULL
   );
   CREATE TABLE sessions (
     token_hash TEXT PRIMARY KEY,
     member_id TEXT NOT NULL REFERENCES members (id) ON DELETE CASCADE,
     expires_at INTEGER NOT NULL
   );
   CREATE INDEX sessions_by_member ON sessions (member_id);
   CREATE TABLE passkeys (
     credential_id TEXT PRIMARY KEY,
     member_id TEXT NOT NULL REFERENCES members (id) ON DELETE CASCADE,
     public_key TEXT NOT NULL,
     counter INTEGER NOT NULL,
     transports TEXT NOT NULL
   );
   CREATE INDEX passkeys_by_member ON passkeys (member_id);
   CREATE TABLE ceremonies (
     id TEXT PRIMARY KEY,
     purpose TEXT NOT NULL,
     member_id TEXT,
     challenge TEXT NOT NULL,
     expires_at INTEGER NOT NULL
   );
   CREATE TABLE invites (
     id TEXT PRIMARY KEY,
     token_hash TEXT NOT NULL UNIQUE,
     name TEXT NOT NULL,
     makes_admin INTEGER NOT NULL DEFAULT 0,
     expires_at INTEGER NOT NULL
   );
   CREATE TABLE passkey_links (
     token_hash TEXT PRIMARY KEY,
     member_id TEXT NOT NULL REFERENCES members (id) ON DELETE CASCADE,
     replaces INTEGER NOT NULL,
     expires_at INTEGER NOT NULL
   );
   CREATE TABLE collections (
     member_id TEXT PRIMARY KEY REFERENCES members (id) ON DELETE CASCADE,
     revision INTEGER NOT NULL,
     document TEXT NOT NULL,
     updated_at INTEGER NOT NULL
   );`,
];
