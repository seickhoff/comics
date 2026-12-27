import { Router } from "express";
import { passkeyAnswerIn } from "../../accounts/adapters/account-requests.ts";
import type { LinkPresenter } from "../../accounts/adapters/link-presenter.ts";
import type { PasskeyLinks } from "../../accounts/application/passkey-links.ts";
import { bodyFrom } from "../../shared/adapters/body.ts";
import type { Gate } from "./gate.ts";
import { HTTP_STATUS } from "./http-status.constants.ts";

export interface PasskeyLinkRoutesDependencies {
  readonly passkeyLinks: PasskeyLinks;
  readonly presenter: LinkPresenter;
  readonly gate: Gate;
}

export function passkeyLinkRoutes({ passkeyLinks, presenter, gate }: PasskeyLinkRoutesDependencies): Router {
  const router = Router();
  router.get("/passkey-links/:token", (request, response) => {
    response.json(passkeyLinks.preview(request.params.token));
  });
  router.post("/passkey-links/:token/challenge", async (request, response) => {
    response.json(await passkeyLinks.askToRedeem(request.params.token));
  });
  router.post("/passkey-links/:token/redeem", async (request, response) => {
    const answer = passkeyAnswerIn(bodyFrom(request.body));
    gate.welcome(response, await passkeyLinks.redeem(request.params.token, answer));
  });
  router.post("/me/passkey-links", (request, response) => {
    const issued = passkeyLinks.issueForOwnDevice(gate.admitMember(request, response).id);
    response.status(HTTP_STATUS.created).json(presenter.passkeyLink(issued));
  });
  return router;
}
