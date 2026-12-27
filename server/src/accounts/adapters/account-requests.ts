import { bodyFrom, textIn, truthIn, type Body } from "../../shared/adapters/body.ts";
import { REFUSAL, Refusal } from "../../shared/domain/refusal.ts";
import type { PasskeyAnswer } from "../application/passkey-ceremonies.ts";
import type { CredentialAnswer } from "../application/ports.ts";
import type { Invitee } from "../domain/links.ts";
import type { Joiner } from "../domain/member.ts";

const EMAIL = /^\S+@\S+$/;

export function joinerIn(body: Body): Joiner {
  const email = textIn(body, "email");
  if (!EMAIL.test(email)) throw new Refusal(REFUSAL.invalid, "Please enter a valid email.");
  return { name: textIn(body, "name"), email };
}

export function inviteeIn(body: Body): Invitee {
  const makesAdmin = "isAdmin" in body && truthIn(body, "isAdmin");
  return { name: textIn(body, "name"), isAdmin: makesAdmin };
}

export function passkeyAnswerIn(body: Body): PasskeyAnswer {
  const { ceremonyId } = body;
  const response = bodyFrom(body.response);
  if (typeof ceremonyId !== "string" || !isCredentialAnswer(response)) {
    throw new Refusal(REFUSAL.invalid, "That is not a passkey answer.");
  }
  return { ceremonyId, response };
}

function isCredentialAnswer(response: Body): response is Body & CredentialAnswer {
  return typeof response.id === "string";
}
