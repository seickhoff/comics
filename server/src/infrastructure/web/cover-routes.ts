import { join, resolve } from "node:path";
import { Router } from "express";
import { DAY_MS, SECOND_MS } from "../../shared/domain/durations.constants.ts";
import { answerNotFound } from "./failures.ts";
import type { Gate } from "./gate.ts";
import { HTTP_STATUS } from "./http-status.constants.ts";

const COVERS_FOLDER = "covers";
const COVER_ID = /^\d+$/;
const DAYS_KEPT = 365;
const SECONDS_KEPT = (DAYS_KEPT * DAY_MS) / SECOND_MS;
/** A cover never changes, so the browser keeps it. Private, because only members may see it. */
const KEEP_COVER = { "Cache-Control": `private, max-age=${SECONDS_KEPT}, immutable` };

/** Serves the pictures in DATA_DIR/covers, named by their Grand Comics Database issue number. */
export function coverRoutes({ dataDir, gate }: { dataDir: string; gate: Gate }): Router {
  const root = resolve(join(dataDir, COVERS_FOLDER));
  const router = Router();
  // eslint-disable-next-line max-params -- Express passes middleware three arguments
  router.get("/covers/:id", (request, response, next) => {
    gate.admitMember(request, response);
    const { id } = request.params;
    if (!COVER_ID.test(id)) return answerNotFound(request, response);
    response.sendFile(`${id}.webp`, { root, headers: KEEP_COVER, cacheControl: false }, (failure) => {
      if (!failure || response.headersSent) return;
      if (isMissing(failure)) return answerNotFound(request, response);
      next(failure);
    });
  });
  return router;
}

function isMissing(failure: Error): boolean {
  return (failure as Error & { status?: number }).status === HTTP_STATUS.notFound;
}
