import type { Request, Response } from "express";
import type { Sessions, SignedIn } from "../../accounts/application/sessions.ts";
import { requireAdmin, type Member } from "../../accounts/domain/member.ts";
import type { SessionCookie } from "./session-cookie.ts";

export interface GateDependencies {
  readonly sessions: Sessions;
  readonly cookie: SessionCookie;
}

/** Turns requests into members, and keeps their session cookie fresh. */
export class Gate {
  readonly #sessions: Sessions;
  readonly #cookie: SessionCookie;

  constructor({ sessions, cookie }: GateDependencies) {
    this.#sessions = sessions;
    this.#cookie = cookie;
  }

  admitMember(request: Request, response: Response): Member {
    const { member, session } = this.#sessions.admit(this.#cookie.read(request));
    this.#cookie.write(response, session);
    return member;
  }

  admitAdmin(request: Request, response: Response): Member {
    const member = this.admitMember(request, response);
    requireAdmin(member);
    return member;
  }

  welcome(response: Response, { member, session }: SignedIn): void {
    this.#cookie.write(response, session);
    response.json(member);
  }

  signOut(request: Request, response: Response): void {
    this.#sessions.signOut(this.#cookie.read(request));
    this.#cookie.clear(response);
  }
}
