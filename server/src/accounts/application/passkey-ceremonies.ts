import type { Clock } from "../../shared/application/ports.ts";
import { REFUSAL, Refusal } from "../../shared/domain/refusal.ts";
import {
  CEREMONY,
  CEREMONY_LIFETIME_MS,
  NOBODY,
  type Ceremony,
  type CeremonyPurpose,
  type RegistrationPurpose,
} from "../domain/ceremony.ts";
import type {
  CeremonyGateway,
  CredentialAnswer,
  Passkey,
  PasskeyAuthority,
  PasskeyGateway,
  PasskeyOwner,
  PromptOptions,
  SecretSource,
} from "./ports.ts";

export interface PasskeyAnswer {
  readonly ceremonyId: string;
  readonly response: CredentialAnswer;
}

export interface PasskeyPrompt {
  readonly ceremonyId: string;
  readonly options: PromptOptions;
}

export interface PasskeyCeremoniesDependencies {
  readonly ceremonies: CeremonyGateway;
  readonly passkeys: PasskeyGateway;
  readonly authority: PasskeyAuthority;
  readonly secrets: SecretSource;
  readonly clock: Clock;
}

/** Passkey prompts and their answers. Each prompt can be answered only once. */
export class PasskeyCeremonies {
  readonly #deps: PasskeyCeremoniesDependencies;

  constructor(dependencies: PasskeyCeremoniesDependencies) {
    this.#deps = dependencies;
  }

  async askToRegister(owner: PasskeyOwner, purpose: RegistrationPurpose): Promise<PasskeyPrompt> {
    const options = await this.#deps.authority.registrationOptions(owner);
    return this.#open(options, { purpose, memberId: owner.memberId });
  }

  async askToSignIn(): Promise<PasskeyPrompt> {
    const options = await this.#deps.authority.signInOptions();
    return this.#open(options, { purpose: CEREMONY.signIn, memberId: NOBODY });
  }

  /** Checks a new passkey, which belongs to the member its prompt was made for. */
  async register(answer: PasskeyAnswer, purpose: RegistrationPurpose): Promise<Passkey> {
    const { challenge, memberId } = this.#close(answer.ceremonyId, purpose);
    const credential = await this.#deps.authority.verifyRegistration({ challenge, response: answer.response });
    return { ...credential, memberId };
  }

  /** The id of the member whose passkey signed. */
  async signIn(answer: PasskeyAnswer): Promise<string> {
    const { challenge } = this.#close(answer.ceremonyId, CEREMONY.signIn);
    const passkey = this.#passkeyInUse(answer.response.id);
    const counter = await this.#deps.authority.verifySignIn({ challenge, response: answer.response }, passkey);
    this.#deps.passkeys.updateCounter(passkey.credentialId, counter);
    return passkey.memberId;
  }

  #open(options: PromptOptions, { purpose, memberId }: Pick<Ceremony, "purpose" | "memberId">): PasskeyPrompt {
    const { ceremonies, clock, secrets } = this.#deps;
    const now = clock.now();
    const ceremonyId = secrets.newId();
    ceremonies.removeExpired(now);
    ceremonies.add({
      id: ceremonyId,
      purpose,
      memberId,
      challenge: options.challenge,
      expiresAt: now + CEREMONY_LIFETIME_MS,
    });
    return { ceremonyId, options };
  }

  #close(id: string, purpose: CeremonyPurpose): Ceremony {
    const ceremony = this.#deps.ceremonies.take(id, purpose);
    if (!ceremony || ceremony.expiresAt <= this.#deps.clock.now()) {
      throw new Refusal(REFUSAL.expired, "That took too long. Please try again.");
    }
    return ceremony;
  }

  #passkeyInUse(credentialId: string): Passkey {
    const passkey = this.#deps.passkeys.find(credentialId);
    if (passkey) return passkey;
    throw new Refusal(
      REFUSAL.signedOut,
      "That passkey is no longer in use here. Ask the admin for a new passkey link."
    );
  }
}
