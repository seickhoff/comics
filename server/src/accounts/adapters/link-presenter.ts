import type { IssuedToken } from "../application/invitations.ts";

/** Pages of the web app that open a link. */
const PAGE = { join: "join", passkey: "passkey" } as const;

export interface LinkView {
  readonly url: string;
  readonly expiresAt: number;
}

/** Turns a one-time token into the link a person opens. */
export class LinkPresenter {
  readonly #appOrigin: string;

  constructor(appOrigin: string) {
    this.#appOrigin = appOrigin;
  }

  inviteLink(issued: IssuedToken): LinkView {
    return this.#present(PAGE.join, issued);
  }

  passkeyLink(issued: IssuedToken): LinkView {
    return this.#present(PAGE.passkey, issued);
  }

  #present(page: string, { token, expiresAt }: IssuedToken): LinkView {
    return { url: `${this.#appOrigin}/${page}/${token}`, expiresAt };
  }
}
