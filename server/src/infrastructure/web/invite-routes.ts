import { Router } from "express";
import { joinerIn, passkeyAnswerIn } from "../../accounts/adapters/account-requests.ts";
import type { Invitations } from "../../accounts/application/invitations.ts";
import { bodyFrom } from "../../shared/adapters/body.ts";
import type { Gate } from "./gate.ts";

export function inviteRoutes({ invitations, gate }: { invitations: Invitations; gate: Gate }): Router {
  const router = Router();
  router.get("/invites/:token", (request, response) => {
    response.json(invitations.preview(request.params.token));
  });
  router.post("/invites/:token/challenge", async (request, response) => {
    const joiner = joinerIn(bodyFrom(request.body));
    response.json(await invitations.askToJoin({ token: request.params.token, joiner }));
  });
  router.post("/invites/:token/accept", async (request, response) => {
    const body = bodyFrom(request.body);
    const joining = { token: request.params.token, joiner: joinerIn(body) };
    gate.welcome(response, await invitations.join(joining, passkeyAnswerIn(body)));
  });
  return router;
}
