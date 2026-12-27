import { MINUTE_MS } from "../../shared/domain/durations.constants.ts";

const CEREMONY_LIFETIME_MINUTES = 5;
/** Long enough to use Face ID; short enough that a stale answer is refused. */
export const CEREMONY_LIFETIME_MS = CEREMONY_LIFETIME_MINUTES * MINUTE_MS;

export const CEREMONY = { signIn: "sign-in", join: "join", link: "link" } as const;

export type CeremonyPurpose = (typeof CEREMONY)[keyof typeof CEREMONY];
export type RegistrationPurpose = Exclude<CeremonyPurpose, typeof CEREMONY.signIn>;

/** Signing in starts before anyone is known, so its ceremony belongs to nobody. */
export const NOBODY = "";

export interface Ceremony {
  readonly id: string;
  readonly purpose: CeremonyPurpose;
  readonly memberId: string;
  readonly challenge: string;
  readonly expiresAt: number;
}
