import { REFUSAL, Refusal } from "../domain/refusal.ts";

const MAX_TEXT_LENGTH = 200;

export type Body = Readonly<Record<string, unknown>>;

const EMPTY_BODY: Body = {};

/** Whatever was sent, as named fields that nobody has checked yet. */
export function bodyFrom(sent: unknown): Body {
  return typeof sent === "object" && sent ? (sent as Body) : EMPTY_BODY;
}

export function textIn(body: Body, field: string): string {
  const value = body[field];
  const text = typeof value === "string" ? value.trim() : "";
  if (!text || text.length > MAX_TEXT_LENGTH) throw new Refusal(REFUSAL.invalid, `Please enter a valid ${field}.`);
  return text;
}

export function truthIn(body: Body, field: string): boolean {
  const value = body[field];
  if (typeof value !== "boolean") throw new Refusal(REFUSAL.invalid, `${field} must be true or false.`);
  return value;
}
