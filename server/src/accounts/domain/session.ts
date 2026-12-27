import { DAY_MS } from "../../shared/domain/durations.constants.ts";

const SESSION_LIFETIME_DAYS = 180;
/** Sliding: every use pushes the expiry this far ahead again. */
export const SESSION_LIFETIME_MS = SESSION_LIFETIME_DAYS * DAY_MS;

export interface Session {
  readonly token: string;
  readonly expiresAt: number;
}
