import type { CookieOptions, Request, Response } from "express";
import type { Session } from "../../accounts/domain/session.ts";

const COOKIE_NAME = "comics_session";
const PAIR_SEPARATOR = ";";
const NO_SESSION = "";

export class SessionCookie {
  readonly #options: CookieOptions;

  constructor({ secure }: { secure: boolean }) {
    this.#options = { httpOnly: true, sameSite: "lax", secure, path: "/" };
  }

  read(request: Request): string {
    const prefix = `${COOKIE_NAME}=`;
    const pairs = (request.get("cookie") ?? "").split(PAIR_SEPARATOR).map((pair) => pair.trim());
    return pairs.find((pair) => pair.startsWith(prefix))?.slice(prefix.length) ?? NO_SESSION;
  }

  write(response: Response, session: Session): void {
    response.cookie(COOKIE_NAME, session.token, { ...this.#options, expires: new Date(session.expiresAt) });
  }

  clear(response: Response): void {
    response.clearCookie(COOKIE_NAME, this.#options);
  }
}
