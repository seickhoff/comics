import type { Clock, UnitOfWork } from "../../shared/application/ports.ts";
import { REFUSAL, Refusal } from "../../shared/domain/refusal.ts";
import { CEREMONY } from "../domain/ceremony.ts";
import { LINK_LIFETIME_MS, NEW_ADMIN, type Invite, type Invitee } from "../domain/links.ts";
import type { Joiner } from "../domain/member.ts";
import type { PasskeyAnswer, PasskeyCeremonies, PasskeyPrompt } from "./passkey-ceremonies.ts";
import type { InviteGateway, MemberGateway, Passkey, PasskeyGateway, SecretSource } from "./ports.ts";
import type { Sessions, SignedIn } from "./sessions.ts";

export interface IssuedToken {
  readonly token: string;
  readonly expiresAt: number;
}

export interface Joining {
  readonly token: string;
  readonly joiner: Joiner;
}

export interface InvitationsDependencies {
  readonly invites: InviteGateway;
  readonly members: MemberGateway;
  readonly passkeys: PasskeyGateway;
  readonly ceremonies: PasskeyCeremonies;
  readonly sessions: Sessions;
  readonly secrets: SecretSource;
  readonly unitOfWork: UnitOfWork;
  readonly clock: Clock;
}

export class Invitations {
  readonly #deps: InvitationsDependencies;

  constructor(dependencies: InvitationsDependencies) {
    this.#deps = dependencies;
  }

  preview(token: string): Invitee {
    const { name, isAdmin } = this.#openInvite(token);
    return { name, isAdmin };
  }

  async askToJoin({ token, joiner }: Joining): Promise<PasskeyPrompt> {
    this.#requireAdmissible({ token, joiner });
    const owner = { ...joiner, memberId: this.#deps.secrets.newId() };
    return this.#deps.ceremonies.askToRegister(owner, CEREMONY.join);
  }

  async join(joining: Joining, answer: PasskeyAnswer): Promise<SignedIn> {
    this.#openInvite(joining.token);
    const passkey = await this.#deps.ceremonies.register(answer, CEREMONY.join);
    return this.#deps.unitOfWork.run(() => this.#admit(joining, passkey));
  }

  issue(invitee: Invitee): IssuedToken {
    const token = this.#deps.secrets.newToken();
    return { token, expiresAt: this.#add(token, invitee) };
  }

  cancel(id: string): void {
    this.#deps.invites.remove(id);
  }

  /** The deployment's own invite for its first admin. Does nothing once there is an admin, so restarts are safe. */
  openForFirstAdmin(token: string): void {
    if (this.#deps.members.hasAdmin()) return;
    this.#deps.invites.removeByToken(token);
    this.#add(token, NEW_ADMIN);
  }

  /** Checks the invite again, because it may have been used while the passkey was being verified. */
  #admit(joining: Joining, passkey: Passkey): SignedIn {
    const { clock, invites, members, passkeys, sessions } = this.#deps;
    const invite = this.#requireAdmissible(joining);
    const member = { ...joining.joiner, id: passkey.memberId, isAdmin: invite.isAdmin };
    members.add(member, clock.now());
    passkeys.add(passkey);
    invites.remove(invite.id);
    return sessions.start(member);
  }

  #requireAdmissible({ token, joiner }: Joining): Invite {
    const invite = this.#openInvite(token);
    if (this.#deps.members.hasEmail(joiner.email)) {
      throw new Refusal(REFUSAL.conflict, "That email already has an account. Sign in instead.");
    }
    return invite;
  }

  #openInvite(token: string): Invite {
    const invite = this.#deps.invites.findOpen(token, this.#deps.clock.now());
    if (!invite) {
      throw new Refusal(REFUSAL.expired, "This invite has expired or was already used. Ask for a new one.");
    }
    return invite;
  }

  #add(token: string, invitee: Invitee): number {
    const expiresAt = this.#deps.clock.now() + LINK_LIFETIME_MS;
    this.#deps.invites.add(token, { ...invitee, id: this.#deps.secrets.newId(), expiresAt });
    return expiresAt;
  }
}
