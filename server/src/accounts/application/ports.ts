import type { Ceremony, CeremonyPurpose } from "../domain/ceremony.ts";
import type { Invite, PasskeyLink } from "../domain/links.ts";
import type { Member } from "../domain/member.ts";
import type { Session } from "../domain/session.ts";

/** A gateway answers `undefined` when it holds no such thing; the use case decides what that means. */
export interface MemberGateway {
  find(id: string): Member | undefined;
  hasEmail(email: string): boolean;
  hasAdmin(): boolean;
  add(member: Member, joinedAt: number): void;
  update(member: Member): void;
  remove(id: string): void;
}

export interface MemberSummary extends Member {
  /** Absent until the member first saves their collection. */
  readonly lastSavedAt?: number;
}

export interface MemberDirectory {
  list(): MemberSummary[];
}

export interface SessionGateway {
  add(session: Session, memberId: string): void;
  /** Moves an open session's expiry, and says whose it is. */
  extend(session: Session, now: number): { memberId: string } | undefined;
  remove(token: string): void;
  removeAllOf(memberId: string): void;
  removeExpired(now: number): void;
}

export interface InviteGateway {
  findOpen(token: string, now: number): Invite | undefined;
  listOpen(now: number): Invite[];
  add(token: string, invite: Invite): void;
  remove(id: string): void;
  removeByToken(token: string): void;
}

export interface PasskeyLinkGateway {
  findOpen(token: string, now: number): PasskeyLink | undefined;
  /** Only a member's newest link works, so this takes the place of any earlier one. */
  replace(token: string, link: PasskeyLink): void;
  remove(token: string): void;
}

export interface CeremonyGateway {
  add(ceremony: Ceremony): void;
  /** Reads and removes in one step, so two answers can never share a challenge. */
  take(id: string, purpose: CeremonyPurpose): Ceremony | undefined;
  removeExpired(now: number): void;
}

export interface Credential {
  readonly credentialId: string;
  readonly publicKey: string;
  readonly counter: number;
  readonly transports: readonly string[];
}

export interface Passkey extends Credential {
  readonly memberId: string;
}

export interface PasskeyGateway {
  find(credentialId: string): Passkey | undefined;
  add(passkey: Passkey): void;
  updateCounter(credentialId: string, counter: number): void;
  removeAllOf(memberId: string): void;
}

export interface CredentialAnswer {
  readonly id: string;
  readonly [field: string]: unknown;
}

export interface PromptOptions {
  readonly challenge: string;
}

export interface PasskeyOwner {
  readonly memberId: string;
  readonly name: string;
  readonly email: string;
}

export interface AnsweredChallenge {
  readonly challenge: string;
  readonly response: CredentialAnswer;
}

/** The passkey standard. It refuses, by throwing, any answer that does not check out. */
export interface PasskeyAuthority {
  registrationOptions(owner: PasskeyOwner): Promise<PromptOptions>;
  signInOptions(): Promise<PromptOptions>;
  verifyRegistration(answer: AnsweredChallenge): Promise<Credential>;
  /** Answers with the passkey's new counter. */
  verifySignIn(answer: AnsweredChallenge, credential: Credential): Promise<number>;
}

export interface SecretSource {
  newId(): string;
  newToken(): string;
}
