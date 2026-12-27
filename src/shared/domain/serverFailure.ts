export const FAILURE = {
  /** Asleep, restarting or out of reach, so the same request may work shortly. */
  unreachable: "unreachable",
  signedOut: "signed-out",
  conflict: "conflict",
  refused: "refused",
} as const;

export type FailureKind = (typeof FAILURE)[keyof typeof FAILURE];

/** The server could not do what was asked. The message is written for the person using the app. */
export class ServerFailure extends Error {
  readonly kind: FailureKind;

  constructor(kind: FailureKind, message: string) {
    super(message);
    this.name = "ServerFailure";
    this.kind = kind;
  }
}

export function isFailure(error: unknown, kind: FailureKind): boolean {
  return error instanceof ServerFailure && error.kind === kind;
}
