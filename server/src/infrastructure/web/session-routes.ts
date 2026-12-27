import { Router } from "express";
import { passkeyAnswerIn } from "../../accounts/adapters/account-requests.ts";
import type { Sessions } from "../../accounts/application/sessions.ts";
import { bodyFrom } from "../../shared/adapters/body.ts";
import type { Gate } from "./gate.ts";
import { HTTP_STATUS } from "./http-status.constants.ts";

export function sessionRoutes({ sessions, gate }: { sessions: Sessions; gate: Gate }): Router {
  const router = Router();
  router.post("/session/challenge", async (_request, response) => {
    response.json(await sessions.askToSignIn());
  });
  router.post("/session", async (request, response) => {
    gate.welcome(response, await sessions.signIn(passkeyAnswerIn(bodyFrom(request.body))));
  });
  router.delete("/session", (request, response) => {
    gate.signOut(request, response);
    response.status(HTTP_STATUS.noContent).end();
  });
  router.get("/me", (request, response) => {
    response.json(gate.admitMember(request, response));
  });
  return router;
}
