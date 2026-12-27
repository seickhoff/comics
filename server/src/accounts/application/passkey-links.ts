import type { Clock, UnitOfWork } from "../../shared/application/ports.ts";
import { REFUSAL, Refusal } from "../../shared/domain/refusal.ts";
import { CEREMONY } from "../domain/ceremony.ts";
import {
  LINK_LIFETIME_MS,
  PASSKEY_LINK,
  replacesDevices,
  type PasskeyLink,
  type PasskeyLinkKind,
} from "../domain/links.ts";
import { existingMember } from "./existing-member.ts";
import type { IssuedToken } from "./invitations.ts";
import type { PasskeyAnswer, PasskeyCeremonies, PasskeyPrompt } from "./passkey-ceremonies.ts";
import type {
  MemberGateway,
  Passkey,
  PasskeyGateway,
  PasskeyLinkGateway,
  SecretSource,
  SessionGateway,
} from "./ports.ts";
import type { Sessions, SignedIn } from "./sessions.ts";

export interface PasskeyLinkPreview {
  readonly name: string;
  readonly replaces: boolean;
}

export interface PasskeyLinksDependencies {
  readonly links: PasskeyLinkGateway;
  readonly members: MemberGateway;
  readonly passkeys: PasskeyGateway;
  readonly openSessions: SessionGateway;
  readonly ceremonies: PasskeyCeremonies;
  readonly sessions: Sessions;
  readonly secrets: SecretSource;
  readonly unitOfWork: UnitOfWork;
  readonly clock: Clock;
}

export class PasskeyLinks {
  readonly #deps: PasskeyLinksDependencies;

  constructor(dependencies: PasskeyLinksDependencies) {
    this.#deps = dependencies;
  }

  /** For the member's own other device: it adds a passkey and leaves the others working. */
  issueForOwnDevice(memberId: string): IssuedToken {
    return this.#issue(memberId, PASSKEY_LINK.addsDevice);
  }

  /** For a lost or replaced device: the new passkey replaces the old ones and signs out everywhere else. */
  issueReplacement(memberId: string): IssuedToken {
    return this.#issue(memberId, PASSKEY_LINK.replacesDevices);
  }

  preview(token: string): PasskeyLinkPreview {
    const link = this.#openLink(token);
    const { name } = existingMember(this.#deps.members, link.memberId);
    return { name, replaces: replacesDevices(link) };
  }

  async askToRedeem(token: string): Promise<PasskeyPrompt> {
    const { id, name, email } = existingMember(this.#deps.members, this.#openLink(token).memberId);
    return this.#deps.ceremonies.askToRegister({ memberId: id, name, email }, CEREMONY.link);
  }

  async redeem(token: string, answer: PasskeyAnswer): Promise<SignedIn> {
    this.#openLink(token);
    const passkey = await this.#deps.ceremonies.register(answer, CEREMONY.link);
    return this.#deps.unitOfWork.run(() => this.#use(token, passkey));
  }

  /** Opens the link again, because it may have been used while the passkey was being verified. */
  #use(token: string, passkey: Passkey): SignedIn {
    const { links, members, passkeys, sessions } = this.#deps;
    const link = this.#openLink(token);
    if (link.memberId !== passkey.memberId) {
      throw new Refusal(REFUSAL.forbidden, "That passkey was made for someone else.");
    }
    if (replacesDevices(link)) this.#forgetDevicesOf(link.memberId);
    passkeys.add(passkey);
    links.remove(token);
    return sessions.start(existingMember(members, link.memberId));
  }

  #forgetDevicesOf(memberId: string): void {
    this.#deps.passkeys.removeAllOf(memberId);
    this.#deps.openSessions.removeAllOf(memberId);
  }

  #issue(memberId: string, kind: PasskeyLinkKind): IssuedToken {
    const { clock, links, members, secrets } = this.#deps;
    existingMember(members, memberId);
    const token = secrets.newToken();
    const expiresAt = clock.now() + LINK_LIFETIME_MS;
    links.replace(token, { memberId, kind, expiresAt });
    return { token, expiresAt };
  }

  #openLink(token: string): PasskeyLink {
    const link = this.#deps.links.findOpen(token, this.#deps.clock.now());
    if (!link) {
      throw new Refusal(REFUSAL.expired, "This link has expired or was already used. Ask for a new one.");
    }
    return link;
  }
}
