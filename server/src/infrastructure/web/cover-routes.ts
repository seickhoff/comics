import express, { Router, type NextFunction, type Request, type Response } from "express";
import { DAY_MS, SECOND_MS } from "../../shared/domain/durations.constants.ts";
import type { CoverFiles } from "../covers/cover-files.ts";
import { answerNotFound } from "./failures.ts";
import type { Gate } from "./gate.ts";
import { HTTP_STATUS } from "./http-status.constants.ts";

/** The app sends about a quarter of this. */
const MAX_PHOTO_SIZE = "600kb";
const PHOTO_TYPE = "image/jpeg";
const DAYS_KEPT = 365;
const SECONDS_KEPT = (DAYS_KEPT * DAY_MS) / SECOND_MS;
/** A cover never changes, so the browser keeps it. Private, because only members may see it. */
const KEEP_COVER = { "Cache-Control": `private, max-age=${SECONDS_KEPT}, immutable` };

/** Serves cover pictures to members, and takes in the ones they photograph. */
export function coverRoutes({ covers, gate }: { covers: CoverFiles; gate: Gate }): Router {
  const router = Router();
  // eslint-disable-next-line max-params -- Express passes middleware three arguments
  router.get("/covers/:id", (request, response, next) => {
    gate.admitMember(request, response);
    const name = covers.nameOf(request.params.id);
    if (!name) return answerNotFound(request, response);
    response.sendFile(name, { root: covers.root, headers: KEEP_COVER, cacheControl: false }, (failure) => {
      if (!failure || response.headersSent) return;
      if (isMissing(failure)) return answerNotFound(request, response);
      next(failure);
    });
  });
  // eslint-disable-next-line max-params -- Express passes middleware three arguments
  const admit = (request: Request, response: Response, next: NextFunction) => {
    gate.admitMember(request, response);
    next();
  };
  const readPhoto = express.raw({ type: PHOTO_TYPE, limit: MAX_PHOTO_SIZE });
  router.post("/covers", admit, readPhoto, async (request, response) => {
    response.status(HTTP_STATUS.created).json({ coverId: await covers.add(request.body) });
  });
  return router;
}

function isMissing(failure: Error): boolean {
  return (failure as Error & { status?: number }).status === HTTP_STATUS.notFound;
}
