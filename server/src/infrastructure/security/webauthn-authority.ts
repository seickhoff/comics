import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
  type AuthenticationResponseJSON,
  type AuthenticatorTransport,
  type RegistrationResponseJSON,
} from "@simplewebauthn/server";
import { isoBase64URL, isoUint8Array } from "@simplewebauthn/server/helpers";
import type {
  AnsweredChallenge,
  Credential,
  PasskeyAuthority,
  PasskeyOwner,
  PromptOptions,
} from "../../accounts/application/ports.ts";
import { REFUSAL, Refusal } from "../../shared/domain/refusal.ts";

const APP_NAME = "Comics";

export interface PasskeySite {
  readonly host: string;
  readonly origin: string;
}

export class WebAuthnAuthority implements PasskeyAuthority {
  readonly #site: PasskeySite;

  constructor(site: PasskeySite) {
    this.#site = site;
  }

  registrationOptions(owner: PasskeyOwner): Promise<PromptOptions> {
    return generateRegistrationOptions({
      rpName: APP_NAME,
      rpID: this.#site.host,
      userID: isoUint8Array.fromUTF8String(owner.memberId),
      userName: owner.email,
      userDisplayName: owner.name,
      attestationType: "none",
      // Discoverable, so signing in needs no email; and always verified by Face ID, Touch ID or a passcode.
      authenticatorSelection: { residentKey: "required", userVerification: "required" },
    });
  }

  signInOptions(): Promise<PromptOptions> {
    return generateAuthenticationOptions({ rpID: this.#site.host, userVerification: "required" });
  }

  async verifyRegistration({ challenge, response }: AnsweredChallenge): Promise<Credential> {
    const result = await refusingFailures(() =>
      verifyRegistrationResponse({
        ...this.#expectations(challenge),
        response: response as unknown as RegistrationResponseJSON,
      })
    );
    if (!result.verified) throw notAccepted();
    const { id, publicKey, counter, transports } = result.registrationInfo.credential;
    return {
      credentialId: id,
      publicKey: isoBase64URL.fromBuffer(publicKey),
      counter,
      transports: transports ?? [],
    };
  }

  async verifySignIn({ challenge, response }: AnsweredChallenge, credential: Credential): Promise<number> {
    const result = await refusingFailures(() =>
      verifyAuthenticationResponse({
        ...this.#expectations(challenge),
        response: response as unknown as AuthenticationResponseJSON,
        credential: webAuthnCredential(credential),
      })
    );
    if (!result.verified) throw notAccepted();
    return result.authenticationInfo.newCounter;
  }

  #expectations(challenge: string) {
    return {
      expectedChallenge: challenge,
      expectedOrigin: this.#site.origin,
      expectedRPID: this.#site.host,
      requireUserVerification: true,
    };
  }
}

function webAuthnCredential({ credentialId, publicKey, counter, transports }: Credential) {
  return {
    id: credentialId,
    publicKey: isoBase64URL.toBuffer(publicKey),
    counter,
    transports: [...transports] as AuthenticatorTransport[],
  };
}

/** The library throws for most bad answers, with details meant for a developer. */
async function refusingFailures<T>(verify: () => Promise<T>): Promise<T> {
  try {
    return await verify();
  } catch (error) {
    console.warn("Passkey not accepted:", error instanceof Error ? error.message : error);
    throw notAccepted();
  }
}

function notAccepted(): Refusal {
  return new Refusal(REFUSAL.signedOut, "That passkey was not accepted. Please try again.");
}
