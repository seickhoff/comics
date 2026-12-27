import { Router } from "express";
import { collectionSaveIn } from "../../collections/adapters/collection-requests.ts";
import type { Collections } from "../../collections/application/collections.ts";
import { bodyFrom } from "../../shared/adapters/body.ts";
import type { Gate } from "./gate.ts";

export function collectionRoutes({ collections, gate }: { collections: Collections; gate: Gate }): Router {
  const router = Router();
  router.get("/collection", (request, response) => {
    response.json(collections.load(gate.admitMember(request, response).id));
  });
  router.get("/collection/revision", (request, response) => {
    response.json({ revision: collections.revisionOf(gate.admitMember(request, response).id) });
  });
  router.put("/collection", (request, response) => {
    const memberId = gate.admitMember(request, response).id;
    const revision = collections.save({ memberId, ...collectionSaveIn(bodyFrom(request.body)) });
    response.json({ revision });
  });
  return router;
}
