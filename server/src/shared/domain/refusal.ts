export const REFUSAL = {
  invalid: "invalid",
  signedOut: "signed-out",
  forbidden: "forbidden",
  unknown: "unknown",
  conflict: "conflict",
  expired: "expired",
} as const;

export type RefusalKind = (typeof REFUSAL)[keyof typeof REFUSAL];

/** A refusal with words the person can read. Anything else thrown is a bug. */
export class Refusal extends Error {
  readonly kind: RefusalKind;

  constructor(kind: RefusalKind, message: string) {
    super(message);
    this.name = "Refusal";
    this.kind = kind;
  }
}
