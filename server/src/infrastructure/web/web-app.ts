import express, { type Express, type NextFunction, type Request, type Response, type Router } from "express";
import { answerFailure, answerNotFound } from "./failures.ts";

const API_ROOT = "/api";
const MAX_BODY_SIZE = "20mb";

export function createWebApp(routers: readonly Router[]): Express {
  const app = express();
  app.disable("x-powered-by");
  app.use(forbidCaching);
  app.get(`${API_ROOT}/health`, (_request, response) => {
    response.json({ ok: true });
  });
  app.use(express.json({ limit: MAX_BODY_SIZE }));
  routers.forEach((router) => app.use(API_ROOT, router));
  app.use(answerNotFound);
  app.use(answerFailure);
  return app;
}

/** Answers are private to one person, and they pass through Vercel's CDN on the way. */
// eslint-disable-next-line max-params -- Express passes middleware three arguments
function forbidCaching(_request: Request, response: Response, next: NextFunction): void {
  response.set("Cache-Control", "no-store");
  next();
}
