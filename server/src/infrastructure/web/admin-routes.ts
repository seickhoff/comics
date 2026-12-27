import { Router } from "express";
import { inviteeIn } from "../../accounts/adapters/account-requests.ts";
import type { LinkPresenter } from "../../accounts/adapters/link-presenter.ts";
import type { Invitations } from "../../accounts/application/invitations.ts";
import type { PasskeyLinks } from "../../accounts/application/passkey-links.ts";
import type { People } from "../../accounts/application/people.ts";
import { bodyFrom, truthIn } from "../../shared/adapters/body.ts";
import type { Gate } from "./gate.ts";
import { HTTP_STATUS } from "./http-status.constants.ts";

export interface AdminRoutesDependencies {
  readonly people: People;
  readonly invitations: Invitations;
  readonly passkeyLinks: PasskeyLinks;
  readonly presenter: LinkPresenter;
  readonly gate: Gate;
}

export function adminRoutes(dependencies: AdminRoutesDependencies): Router {
  const router = Router();
  addInviteRoutes(router, dependencies);
  addMemberRoutes(router, dependencies);
  return router;
}

function addInviteRoutes(router: Router, { gate, invitations, people, presenter }: AdminRoutesDependencies): void {
  router.get("/admin/people", (request, response) => {
    gate.admitAdmin(request, response);
    response.json(people.list());
  });
  router.post("/admin/invites", (request, response) => {
    gate.admitAdmin(request, response);
    const issued = invitations.issue(inviteeIn(bodyFrom(request.body)));
    response.status(HTTP_STATUS.created).json(presenter.inviteLink(issued));
  });
  router.delete("/admin/invites/:id", (request, response) => {
    gate.admitAdmin(request, response);
    invitations.cancel(request.params.id);
    response.status(HTTP_STATUS.noContent).end();
  });
}

function addMemberRoutes(router: Router, { gate, passkeyLinks, people, presenter }: AdminRoutesDependencies): void {
  router.post("/admin/members/:id/passkey-links", (request, response) => {
    gate.admitAdmin(request, response);
    const issued = passkeyLinks.issueReplacement(request.params.id);
    response.status(HTTP_STATUS.created).json(presenter.passkeyLink(issued));
  });
  router.put("/admin/members/:id/admin", (request, response) => {
    const actorId = gate.admitAdmin(request, response).id;
    const isAdmin = truthIn(bodyFrom(request.body), "isAdmin");
    people.changeRole({ actorId, memberId: request.params.id, isAdmin });
    response.status(HTTP_STATUS.noContent).end();
  });
  router.delete("/admin/members/:id", (request, response) => {
    const actorId = gate.admitAdmin(request, response).id;
    people.remove({ actorId, memberId: request.params.id });
    response.status(HTTP_STATUS.noContent).end();
  });
}
