import type { NextFunction, Request, Response } from "express";
import { REFUSAL, Refusal, type RefusalKind } from "../../shared/domain/refusal.ts";
import { HTTP_STATUS } from "./http-status.constants.ts";

interface Failure {
  readonly status: number;
  readonly message: string;
}

const REFUSAL_STATUS: Readonly<Record<RefusalKind, number>> = {
  [REFUSAL.invalid]: HTTP_STATUS.badRequest,
  [REFUSAL.signedOut]: HTTP_STATUS.unauthorized,
  [REFUSAL.forbidden]: HTTP_STATUS.forbidden,
  [REFUSAL.unknown]: HTTP_STATUS.notFound,
  [REFUSAL.conflict]: HTTP_STATUS.conflict,
  [REFUSAL.expired]: HTTP_STATUS.gone,
};

/** What Express itself reports about a body it could not take. */
const BODY_FAILURES: readonly Failure[] = [
  { status: HTTP_STATUS.contentTooLarge, message: "This collection is too large to save." },
  { status: HTTP_STATUS.badRequest, message: "The request could not be read." },
];

const UNEXPECTED: Failure = {
  status: HTTP_STATUS.serverError,
  message: "Something went wrong. Please try again.",
};

/** Express recognises its error handler by these four parameters. */
// eslint-disable-next-line max-params
export function answerFailure(error: unknown, _request: Request, response: Response, _next: NextFunction): void {
  const { status, message } = failureFor(error);
  if (status === UNEXPECTED.status) console.error(error);
  response.status(status).json({ message });
}

export function answerNotFound(_request: Request, response: Response): void {
  response.status(HTTP_STATUS.notFound).json({ message: "Not found." });
}

function failureFor(error: unknown): Failure {
  if (error instanceof Refusal) return { status: REFUSAL_STATUS[error.kind], message: error.message };
  const { status } = error as Partial<Failure>;
  return BODY_FAILURES.find((failure) => failure.status === status) ?? UNEXPECTED;
}
