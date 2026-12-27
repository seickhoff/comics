import type { Clock } from "../../shared/application/ports.ts";
import { REFUSAL, Refusal } from "../../shared/domain/refusal.ts";
import type { Member } from "../domain/member.ts";
import { SESSION_LIFETIME_MS, type Session } from "../domain/session.ts";
import { existingMember } from "./existing-member.ts";
import type { PasskeyAnswer, PasskeyCeremonies, PasskeyPrompt } from "./passkey-ceremonies.ts";
import type { MemberGateway, SecretSource, SessionGateway } from "./ports.ts";

export interface SignedIn {
  readonly member: Member;
  readonly session: Session;
}

export interface SessionsDependencies {
  readonly sessions: SessionGateway;
  readonly members: MemberGateway;
  readonly ceremonies: PasskeyCeremonies;
  readonly secrets: SecretSource;
  readonly clock: Clock;
}

export class Sessions {
  readonly #deps: SessionsDependencies;

  constructor(dependencies: SessionsDependencies) {
    this.#deps = dependencies;
  }

  askToSignIn(): Promise<PasskeyPrompt> {
    return this.#deps.ceremonies.askToSignIn();
  }

  async signIn(answer: PasskeyAnswer): Promise<SignedIn> {
    const memberId = await this.#deps.ceremonies.signIn(answer);
    return this.start(existingMember(this.#deps.members, memberId));
  }

  start(member: Member): SignedIn {
    const { clock, secrets, sessions } = this.#deps;
    const session = { token: secrets.newToken(), expiresAt: this.#nextExpiry() };
    sessions.removeExpired(clock.now());
    sessions.add(session, member.id);
    return { member, session };
  }

  /** The signed-in member, with their session's expiry pushed ahead. */
  admit(token: string): SignedIn {
    const session = { token, expiresAt: this.#nextExpiry() };
    const owner = this.#deps.sessions.extend(session, this.#deps.clock.now());
    if (!owner) throw new Refusal(REFUSAL.signedOut, "You are signed out.");
    return { member: existingMember(this.#deps.members, owner.memberId), session };
  }

  signOut(token: string): void {
    this.#deps.sessions.remove(token);
  }

  #nextExpiry(): number {
    return this.#deps.clock.now() + SESSION_LIFETIME_MS;
  }
}
