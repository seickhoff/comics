import { createHash } from "node:crypto";

/** SQLite has no booleans. */
export function toFlag(value: unknown): number {
  return value ? 1 : 0;
}

export function fromFlag(flag: number): boolean {
  return flag === 1;
}

/** Tokens are 256 random bits, so a plain digest is enough to make a stolen table useless. */
export function hashOf(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
