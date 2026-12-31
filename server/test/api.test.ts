import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { createApp, createUseCases } from "../src/composition.ts";
import { readConfiguration } from "../src/infrastructure/configuration.ts";
import { openDatabase } from "../src/infrastructure/persistence/database.ts";
import { Authenticator } from "./authenticator.ts";

const ORIGIN = "http://localhost:5181";
const ADMIN_TOKEN = "a".repeat(40);
const DAY = 24 * 60 * 60_000;

/** One browser: it keeps its own session cookie. */
class Browser {
  cookie = "";
  readonly #base: string;

  constructor(base: string) {
    this.#base = base;
  }

  async call(method: string, path: string, body?: unknown) {
    const response = await fetch(this.#base + path, {
      method,
      headers: { cookie: this.cookie, "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const setCookie = response.headers.get("set-cookie");
    if (setCookie) this.cookie = setCookie.split(";")[0];
    const text = await response.text();
    return { status: response.status, headers: response.headers, body: text ? JSON.parse(text) : undefined };
  }

  async join(token: string, name: string, phone = new Authenticator(ORIGIN)) {
    const joiner = { name, email: `${name}@example.com` };
    const prompt = await this.call("POST", `/api/invites/${token}/challenge`, joiner);
    if (prompt.status !== 200) return { phone, ...prompt };
    const answer = phone.create(prompt.body);
    return { phone, ...(await this.call("POST", `/api/invites/${token}/accept`, { ...joiner, ...answer })) };
  }

  async signIn(phone: Authenticator) {
    const prompt = await this.call("POST", "/api/session/challenge");
    return this.call("POST", "/api/session", phone.sign(prompt.body));
  }
}

async function start(t: TestContext) {
  const dataDir = mkdtempSync(join(tmpdir(), "comics-"));
  const time = { now: Date.now() };
  const clock = { now: () => time.now };
  const configuration = readConfiguration({ DATA_DIR: dataDir, APP_ORIGIN: ORIGIN });
  const db = openDatabase(dataDir);
  const services = createUseCases({ db, configuration, clock });
  services.invitations.openForFirstAdmin(ADMIN_TOKEN);
  const server = createApp(services, configuration).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => {
    server.close();
    server.closeAllConnections();
    db.close();
    rmSync(dataDir, { recursive: true });
  });
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const admin = new Browser(base);
  const { phone, body } = await admin.join(ADMIN_TOKEN, "scott");
  const addMember = async (name: string) => {
    const invite = await admin.call("POST", "/api/admin/invites", { name });
    const browser = new Browser(base);
    const joined = await browser.join(tokenIn(invite.body.url), name);
    return { browser, phone: joined.phone, id: joined.body.id as string };
  };
  const addCover = (id: string, picture: string) => {
    mkdirSync(join(dataDir, "covers"), { recursive: true });
    writeFileSync(join(dataDir, "covers", `${id}.webp`), picture);
  };
  return {
    base,
    addCover,
    clock: time,
    services,
    admin,
    adminPhone: phone,
    adminId: body.id as string,
    newBrowser: () => new Browser(base),
    addMember,
  };
}

const tokenIn = (url: string) => url.split("/").at(-1)!;
const comics = (...titles: string[]) => ({ comics: titles.map((title) => ({ title })) });

test("the first invite makes an admin, works once, and is not added again", async (t) => {
  const { admin, services, newBrowser } = await start(t);
  assert.equal((await admin.call("GET", "/api/me")).body.isAdmin, true);
  assert.equal((await newBrowser().join(ADMIN_TOKEN, "eve")).status, 410);
  services.invitations.openForFirstAdmin(ADMIN_TOKEN);
  assert.equal((await newBrowser().call("GET", `/api/invites/${ADMIN_TOKEN}`)).status, 410);
});

test("a passkey signs in, and signing out ends the session", async (t) => {
  const { adminPhone, newBrowser } = await start(t);
  const browser = newBrowser();
  assert.equal((await browser.signIn(adminPhone)).body.name, "scott");
  const { cookie } = browser;
  await browser.call("DELETE", "/api/session");
  browser.cookie = cookie;
  assert.equal((await browser.call("GET", "/api/me")).status, 401);
});

test("an answer cannot be replayed, forged, or made on another site", async (t) => {
  const { adminPhone, newBrowser } = await start(t);
  const browser = newBrowser();
  const prompt = await browser.call("POST", "/api/session/challenge");
  const answer = adminPhone.sign(prompt.body);
  assert.equal((await browser.call("POST", "/api/session", answer)).status, 200);
  assert.equal((await browser.call("POST", "/api/session", answer)).status, 410);
  assert.equal((await browser.signIn(new Authenticator(ORIGIN))).status, 401);

  const forged = adminPhone.sign((await browser.call("POST", "/api/session/challenge")).body);
  const signature = new Authenticator(ORIGIN).sign(prompt.body).response.response;
  Object.assign(forged.response.response, { signature: (signature as { signature: string }).signature });
  assert.equal((await browser.call("POST", "/api/session", forged)).status, 401);

  const invite = await newBrowser().join(ADMIN_TOKEN, "x", new Authenticator("https://evil.example"));
  assert.notEqual(invite.status, 200);
});

test("a joining passkey from another site is refused and leaves the invite open", async (t) => {
  const { admin, newBrowser } = await start(t);
  const token = tokenIn((await admin.call("POST", "/api/admin/invites", { name: "Ann" })).body.url);
  assert.equal((await newBrowser().join(token, "ann", new Authenticator("https://evil.example"))).status, 401);
  assert.equal((await newBrowser().join(token, "ann")).status, 200);
});

test("sessions slide while used and lapse when not", async (t) => {
  const { admin, clock } = await start(t);
  clock.now += 170 * DAY;
  assert.equal((await admin.call("GET", "/api/me")).status, 200);
  clock.now += 170 * DAY;
  assert.equal((await admin.call("GET", "/api/me")).status, 200);
  clock.now += 181 * DAY;
  assert.equal((await admin.call("GET", "/api/me")).status, 401);
});

test("each person has one collection, and only they can reach it", async (t) => {
  const { admin, addMember, newBrowser } = await start(t);
  const ann = await addMember("ann");
  assert.deepEqual((await ann.browser.call("GET", "/api/collection")).body, { revision: 0 });
  await admin.call("PUT", "/api/collection", { baseRevision: 0, document: comics("Hulk") });
  await ann.browser.call("PUT", "/api/collection", { baseRevision: 0, document: comics("Batman") });
  assert.deepEqual((await admin.call("GET", "/api/collection")).body, { revision: 1, document: comics("Hulk") });
  assert.deepEqual((await ann.browser.call("GET", "/api/collection")).body.document, comics("Batman"));
  const stranger = await newBrowser().call("GET", "/api/collection");
  assert.equal(stranger.status, 401);
  assert.equal(stranger.headers.get("cache-control"), "no-store");
});

test("an out-of-date save is refused and changes nothing", async (t) => {
  const { admin } = await start(t);
  await admin.call("PUT", "/api/collection", { baseRevision: 0, document: comics("Hulk") });
  await admin.call("PUT", "/api/collection", { baseRevision: 1, document: comics("Hulk", "Thor") });
  assert.equal((await admin.call("PUT", "/api/collection", { baseRevision: 1, document: comics() })).status, 409);
  assert.deepEqual((await admin.call("GET", "/api/collection")).body, {
    revision: 2,
    document: comics("Hulk", "Thor"),
  });
  assert.equal((await admin.call("PUT", "/api/collection", { baseRevision: 2, document: [] })).status, 400);
});

test("an older version of the app cannot save over a newer format", async (t) => {
  const { admin } = await start(t);
  const save = async (baseRevision: number, document: object) =>
    (await admin.call("PUT", "/api/collection", { baseRevision, document })).status;
  const newer = { format: 2, ...comics("Hulk") };
  assert.equal(await save(0, comics("Hulk")), 200);
  assert.equal(await save(1, newer), 200);
  assert.equal(await save(2, comics("Thor")), 409);
  assert.equal(await save(2, { format: "9", ...comics("Thor") }), 409);
  assert.deepEqual((await admin.call("GET", "/api/collection")).body, { revision: 2, document: newer });
  assert.equal(await save(2, newer), 200);
});

test("members cannot use admin routes", async (t) => {
  const { addMember, adminId } = await start(t);
  const { browser } = await addMember("ann");
  for (const [method, path] of [
    ["GET", "/api/admin/people"],
    ["POST", "/api/admin/invites"],
    ["DELETE", "/api/admin/invites/x"],
    ["POST", `/api/admin/members/${adminId}/passkey-links`],
    ["PUT", `/api/admin/members/${adminId}/admin`],
    ["DELETE", `/api/admin/members/${adminId}`],
  ]) {
    assert.equal(
      (await browser.call(method, path, method === "GET" ? undefined : { isAdmin: true })).status,
      403,
      `${method} ${path}`
    );
  }
});

test("admins can promote, cannot change or remove themselves, and removal deletes everything", async (t) => {
  const { admin, addMember, adminId } = await start(t);
  const ann = await addMember("ann");
  assert.equal((await admin.call("DELETE", `/api/admin/members/${adminId}`)).status, 409);
  assert.equal((await admin.call("PUT", `/api/admin/members/${adminId}/admin`, { isAdmin: false })).status, 409);
  await admin.call("PUT", `/api/admin/members/${ann.id}/admin`, { isAdmin: true });
  assert.equal((await ann.browser.call("GET", "/api/admin/people")).body.members.length, 2);
  assert.equal((await admin.call("DELETE", `/api/admin/members/${ann.id}`)).status, 204);
  assert.equal((await ann.browser.call("GET", "/api/me")).status, 401);
  assert.equal((await ann.browser.signIn(ann.phone)).status, 401);
});

test("a cancelled or expired invite no longer works", async (t) => {
  const { admin, clock, newBrowser } = await start(t);
  const cancelled = tokenIn((await admin.call("POST", "/api/admin/invites", { name: "Ann" })).body.url);
  const [{ id }] = (await admin.call("GET", "/api/admin/people")).body.invites;
  await admin.call("DELETE", `/api/admin/invites/${id}`);
  assert.equal((await newBrowser().join(cancelled, "ann")).status, 410);
  const expired = tokenIn((await admin.call("POST", "/api/admin/invites", { name: "Ann" })).body.url);
  clock.now += 8 * DAY;
  assert.equal((await newBrowser().join(expired, "ann")).status, 410);
});

test("my own link adds a device; an admin's link replaces every device", async (t) => {
  const { admin, addMember, newBrowser } = await start(t);
  const ann = await addMember("ann");
  const redeem = async (url: string) => {
    const phone = new Authenticator(ORIGIN);
    const browser = newBrowser();
    const prompt = await browser.call("POST", `/api/passkey-links/${tokenIn(url)}/challenge`);
    const reply = await browser.call("POST", `/api/passkey-links/${tokenIn(url)}/redeem`, phone.create(prompt.body));
    assert.equal(reply.status, 200);
    return phone;
  };

  const laptop = await redeem((await ann.browser.call("POST", "/api/me/passkey-links")).body.url);
  assert.equal((await newBrowser().signIn(laptop)).status, 200);
  assert.equal((await newBrowser().signIn(ann.phone)).status, 200);

  const replacement = await redeem((await admin.call("POST", `/api/admin/members/${ann.id}/passkey-links`)).body.url);
  assert.equal((await newBrowser().signIn(replacement)).status, 200);
  assert.equal((await newBrowser().signIn(laptop)).status, 401);
  assert.equal((await newBrowser().signIn(ann.phone)).status, 401);
  assert.equal((await ann.browser.call("GET", "/api/me")).status, 401);
});

test("the session cookie is Secure exactly when the site is served over https", () => {
  assert.equal(readConfiguration({ APP_ORIGIN: "https://comics.example" }).cookieSecure, true);
  assert.equal(readConfiguration({ APP_ORIGIN: "http://localhost:5181" }).cookieSecure, false);
});

test("covers are for members, and their browsers keep them", async (t) => {
  const { base, admin, addCover } = await start(t);
  addCover("36420", "a picture");
  const cover = (id: string, cookie = admin.cookie) => fetch(`${base}/api/covers/${id}`, { headers: { cookie } });

  const found = await cover("36420");
  assert.equal(found.status, 200);
  assert.equal(found.headers.get("content-type"), "image/webp");
  assert.match(found.headers.get("cache-control")!, /^private, max-age=31536000, immutable$/);
  assert.equal(await found.text(), "a picture");
  assert.equal((await cover("36420", "")).status, 401);
});

test("a member's cover photo is stored and served back to members", async (t) => {
  const { base, admin } = await start(t);
  const send = (body: Buffer, { type = "image/jpeg", cookie = admin.cookie } = {}) =>
    fetch(`${base}/api/covers`, {
      method: "POST",
      headers: { cookie, "content-type": type },
      body: new Uint8Array(body),
    });
  const photo = Buffer.concat([Buffer.from("ffd8ff", "hex"), Buffer.from("a photo")]);

  const kept = await send(photo);
  assert.equal(kept.status, 201);
  const { coverId } = (await kept.json()) as { coverId: string };
  const found = await fetch(`${base}/api/covers/${coverId}`, { headers: { cookie: admin.cookie } });
  assert.equal(found.headers.get("content-type"), "image/jpeg");
  assert.deepEqual(Buffer.from(await found.arrayBuffer()), photo);

  assert.equal((await send(photo, { cookie: "" })).status, 401);
  assert.equal((await send(Buffer.from("<script>"))).status, 400);
  assert.equal((await send(photo, { type: "text/html" })).status, 400);
  assert.equal((await send(Buffer.concat([photo, Buffer.alloc(700_000)]))).status, 413);
});

test("a cover that isn't there is not found, and that answer is not kept", async (t) => {
  const { base, admin } = await start(t);
  for (const id of ["1", "..%2Fcomics.db", "abc"]) {
    const answer = await fetch(`${base}/api/covers/${id}`, { headers: { cookie: admin.cookie } });
    assert.equal(answer.status, 404);
    assert.equal(answer.headers.get("cache-control"), "no-store");
  }
});
