import {
  browserSupportsWebAuthn,
  startAuthentication,
  startRegistration,
  type PublicKeyCredentialCreationOptionsJSON,
  type PublicKeyCredentialRequestOptionsJSON,
} from "@simplewebauthn/browser";
import type { PasskeyAnswer, PasskeyDevice, PasskeyPrompt } from "../account/application/ports";

const PROMPT_REFUSED = "NotAllowedError";

export class BrowserPasskeys implements PasskeyDevice {
  async create({ ceremonyId, options }: PasskeyPrompt): Promise<PasskeyAnswer> {
    const optionsJSON = options as PublicKeyCredentialCreationOptionsJSON;
    return { ceremonyId, response: await prompted(() => startRegistration({ optionsJSON })) };
  }

  async sign({ ceremonyId, options }: PasskeyPrompt): Promise<PasskeyAnswer> {
    const optionsJSON = options as PublicKeyCredentialRequestOptionsJSON;
    return { ceremonyId, response: await prompted(() => startAuthentication({ optionsJSON })) };
  }
}

async function prompted<T>(prompt: () => Promise<T>): Promise<T> {
  if (!browserSupportsWebAuthn()) throw new Error("This browser can't use passkeys. Try Safari or Chrome.");
  try {
    return await prompt();
  } catch (error) {
    if (wasCancelled(error)) throw new Error("The passkey prompt was cancelled. Please try again.");
    throw error;
  }
}

/** SimpleWebAuthn wraps the browser's own error and keeps it as the cause. */
function wasCancelled(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return error.name === PROMPT_REFUSED || (error.cause instanceof Error && error.cause.name === PROMPT_REFUSED);
}
