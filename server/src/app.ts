import express, { type Express, type NextFunction, type Request, type Response } from "express";
import { Accounts, type Member, type Session } from "./accounts.ts";
import { Collections } from "./collections.ts";
import type { Config } from "./config.ts";
import type { Db } from "./database.ts";
import { Passkeys, type PasskeyAnswer } from "./passkeys.ts";
import { Problem } from "./problem.ts";

const COOKIE = "comics_session";
const MAX_BODY = "20mb";
const MAX_TEXT = 200;

export function createServices(db: Db, config: Config, now: () => number = Date.now) {
  const passkeys = new Passkeys(db, { host: config.passkeyHost, origin: config.appOrigin }, now);
  return {
    passkeys,
    accounts: new Accounts(db, passkeys, config.appOrigin, now),
    collections: new Collections(db, now),
  };
}

export function createApp(services: ReturnType<typeof createServices>, config: Config): Express {
  const { accounts, collections, passkeys } = services;
  const app = express();
  app.disable("x-powered-by");
  app.use((_request, response, next) => {
    // Answers are private to one person, and they pass through Vercel's CDN on the way.
    response.set("Cache-Control", "no-store");
    next();
  });
  app.get("/api/health", (_request, response) => void response.json({ ok: true }));
  app.use(express.json({ limit: MAX_BODY }));

  const cookie = { httpOnly: true, sameSite: "lax", secure: config.cookieSecure, path: "/" } as const;
  const keep = (response: Response, session: Session) =>
    response.cookie(COOKIE, session.token, { ...cookie, expires: new Date(session.expiresAt) });
  const welcome = (response: Response, signedIn: { member: Member; session: Session }) =>
    void keep(response, signedIn.session).json(signedIn.member);

  const signedIn = (request: Request, response: Response): Member => {
    const { member, session } = accounts.admit(sessionToken(request));
    keep(response, session);
    return member;
  };
  const admin = (request: Request, response: Response): Member => {
    const member = signedIn(request, response);
    if (!member.isAdmin) throw new Problem(403, "Only an admin can do that.");
    return member;
  };

  // Signing in

  app.post("/api/session/challenge", async (_request, response) => {
    response.json(await passkeys.askToSignIn());
  });
  app.post("/api/session", async (request, response) => {
    welcome(response, await accounts.signIn(answerFrom(request)));
  });
  app.delete("/api/session", (request, response) => {
    accounts.signOut(sessionToken(request));
    response.clearCookie(COOKIE, cookie).status(204).end();
  });
  app.get("/api/me", (request, response) => void response.json(signedIn(request, response)));

  // Joining, and new passkeys

  app.get("/api/invites/:token", (request, response) => {
    response.json(accounts.previewInvite(request.params.token));
  });
  app.post("/api/invites/:token/challenge", async (request, response) => {
    response.json(await accounts.askToJoin(request.params.token, joinerFrom(request)));
  });
  app.post("/api/invites/:token/accept", async (request, response) => {
    welcome(response, await accounts.join(request.params.token, joinerFrom(request), answerFrom(request)));
  });
  app.get("/api/passkey-links/:token", (request, response) => {
    response.json(accounts.previewPasskeyLink(request.params.token));
  });
  app.post("/api/passkey-links/:token/challenge", async (request, response) => {
    response.json(await accounts.askForLinkedPasskey(request.params.token));
  });
  app.post("/api/passkey-links/:token/redeem", async (request, response) => {
    welcome(response, await accounts.redeemPasskeyLink(request.params.token, answerFrom(request)));
  });
  app.post("/api/me/passkey-links", (request, response) => {
    response.status(201).json(accounts.linkForMyDevice(signedIn(request, response).id));
  });

  // The member's own collection

  app.get("/api/collection", (request, response) => {
    response.json(collections.load(signedIn(request, response).id));
  });
  app.get("/api/collection/revision", (request, response) => {
    response.json({ revision: collections.revisionOf(signedIn(request, response).id) });
  });
  app.put("/api/collection", (request, response) => {
    const member = signedIn(request, response);
    const { baseRevision, document } = bodyOf(request);
    if (!Number.isInteger(baseRevision) || !isCollection(document)) {
      throw new Problem(400, "That is not a collection.");
    }
    const result = collections.save(member.id, baseRevision as number, document);
    if (result.saved) response.json({ revision: result.revision });
    else response.status(409).json({ message: "This collection was changed on another device." });
  });

  // Admin

  app.get("/api/admin/people", (request, response) => {
    admin(request, response);
    response.json(accounts.people());
  });
  app.post("/api/admin/invites", (request, response) => {
    admin(request, response);
    const { isAdmin } = bodyOf(request);
    response.status(201).json(accounts.invite({ name: textFrom(request, "name"), isAdmin: isAdmin === true }));
  });
  app.delete("/api/admin/invites/:id", (request, response) => {
    admin(request, response);
    accounts.cancelInvite(request.params.id);
    response.status(204).end();
  });
  app.post("/api/admin/members/:id/passkey-links", (request, response) => {
    admin(request, response);
    response.status(201).json(accounts.replacementLink(request.params.id));
  });
  app.put("/api/admin/members/:id/admin", (request, response) => {
    const actor = admin(request, response);
    const { isAdmin } = bodyOf(request);
    if (typeof isAdmin !== "boolean") throw new Problem(400, "isAdmin must be true or false.");
    accounts.setAdmin(actor.id, request.params.id, isAdmin);
    response.status(204).end();
  });
  app.delete("/api/admin/members/:id", (request, response) => {
    accounts.removeMember(admin(request, response).id, request.params.id);
    response.status(204).end();
  });

  app.use((_request, response) => void response.status(404).json({ message: "Not found." }));
  app.use(answerFailure);
  return app;
}

/** Express knows this is the error handler by its four parameters. */
function answerFailure(error: unknown, _request: Request, response: Response, _next: NextFunction): void {
  if (error instanceof Problem) {
    response.status(error.status).json({ message: error.message });
    return;
  }
  const status = (error as { status?: unknown }).status;
  if (status === 413) {
    response.status(413).json({ message: "This collection is too large to save." });
  } else if (status === 400) {
    response.status(400).json({ message: "The request could not be read." });
  } else {
    console.error(error);
    response.status(500).json({ message: "Something went wrong. Please try again." });
  }
}

function sessionToken(request: Request): string {
  for (const pair of (request.get("cookie") ?? "").split(";")) {
    const [name, value] = pair.trim().split("=");
    if (name === COOKIE) return value ?? "";
  }
  return "";
}

function bodyOf(request: Request): Record<string, unknown> {
  return typeof request.body === "object" && request.body !== null ? request.body : {};
}

function textFrom(request: Request, field: string): string {
  const value = bodyOf(request)[field];
  const text = typeof value === "string" ? value.trim() : "";
  if (!text || text.length > MAX_TEXT) throw new Problem(400, `Please enter a valid ${field}.`);
  return text;
}

function joinerFrom(request: Request): { name: string; email: string } {
  const email = textFrom(request, "email");
  if (!/^\S+@\S+$/.test(email)) throw new Problem(400, "Please enter a valid email.");
  return { name: textFrom(request, "name"), email };
}

function answerFrom(request: Request): PasskeyAnswer {
  const { ceremonyId, response } = bodyOf(request) as Partial<PasskeyAnswer>;
  if (typeof ceremonyId !== "string" || typeof response?.id !== "string") {
    throw new Problem(400, "That is not a passkey answer.");
  }
  return { ceremonyId, response };
}

function isCollection(document: unknown): document is object {
  return typeof document === "object" && document !== null && Array.isArray((document as { comics?: unknown }).comics);
}
