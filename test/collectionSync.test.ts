import { beforeEach, describe, expect, it } from "vitest";
import { CollectionSync, SAVE_STATE } from "../src/collection/application/collectionSync";
import { FAILURE } from "../src/shared/domain/serverFailure";
import { documentWith, FakeDrafts, FakeServer, FakeTimer, RecordingListener, titlesIn } from "./support/fakes";

const MEMBER = "scott";
let server: FakeServer, drafts: FakeDrafts, timer: FakeTimer, listener: RecordingListener, sync: CollectionSync;

beforeEach(() => {
  [server, drafts, timer, listener] = [new FakeServer(), new FakeDrafts(), new FakeTimer(), new RecordingListener()];
  server.stored = { revision: 1, document: documentWith("Hulk") };
  sync = open(false);
});

function open(hasUnsavedEdits: boolean) {
  const opened = { memberId: MEMBER, revision: 1, document: documentWith("Hulk"), hasUnsavedEdits };
  const created = new CollectionSync({ server, drafts, timer }, opened);
  created.listen(listener);
  return created;
}

describe("saving", () => {
  it("saves an edit after a moment", async () => {
    sync.edit(documentWith("Hulk", "Thor"));
    expect(server.stored.revision).toBe(1);
    await timer.ring();
    expect(titlesIn(server.stored.document)).toEqual(["Hulk", "Thor"]);
    expect(listener.states).toEqual([SAVE_STATE.saving, SAVE_STATE.saved]);
  });

  it("does not save a document that did not change", async () => {
    sync.edit(documentWith("Hulk"));
    await timer.ring();
    expect(server.stored.revision).toBe(1);
  });

  it("saves edits that were waiting on this device", async () => {
    const waiting = open(true);
    expect(waiting.hasUnsavedEdits()).toBe(true);
    expect(await waiting.saveNow()).toBe(true);
    expect(server.stored.revision).toBe(2);
  });

  it("keeps a draft while the server is out of reach, then saves and clears it", async () => {
    server.nextFailures = [FAILURE.unreachable];
    sync.edit(documentWith("Thor"));
    await timer.ring();
    expect(titlesIn(drafts.find(MEMBER)?.document)).toEqual(["Thor"]);
    expect(listener.states).toContain(SAVE_STATE.unsaved);
    await timer.ring();
    expect(titlesIn(server.stored.document)).toEqual(["Thor"]);
    expect(drafts.find(MEMBER)).toBeUndefined();
  });

  it("ends an expired session and keeps the edits", async () => {
    server.nextFailures = [FAILURE.signedOut];
    sync.edit(documentWith("Thor"));
    expect(await sync.saveNow()).toBe(false);
    expect(listener.sessionsEnded).toBe(1);
    expect(titlesIn(drafts.find(MEMBER)?.document)).toEqual(["Thor"]);
  });
});

describe("another device saved first", () => {
  beforeEach(() => {
    server.stored = { revision: 2, document: documentWith("Batman") };
  });

  it("gives way to the newer copy and says so", async () => {
    sync.edit(documentWith("Thor"));
    expect(await sync.saveNow()).toBe(true);
    expect(titlesIn(server.stored.document)).toEqual(["Batman"]);
    expect(listener.shown.map(titlesIn)).toEqual([["Batman"]]);
    expect(listener.overwrites).toBe(1);
  });

  it("keeps a draft when the newer copy cannot be fetched", async () => {
    sync.edit(documentWith("Thor"));
    server.nextFailures = [FAILURE.conflict, FAILURE.unreachable];
    expect(await sync.saveNow()).toBe(false);
    expect(titlesIn(drafts.find(MEMBER)?.document)).toEqual(["Thor"]);
  });

  it("shows the newer copy on returning to the app", async () => {
    await sync.resume();
    expect(listener.shown.map(titlesIn)).toEqual([["Batman"]]);
    expect(listener.overwrites).toBe(0);
  });

  it("never replaces an edit made while the newer copy was on its way", async () => {
    server.duringLoad = () => sync.edit(documentWith("Thor"));
    await sync.resume();
    expect(listener.shown).toEqual([]);
    expect(sync.hasUnsavedEdits()).toBe(true);
  });
});

it("keeps a draft as the app leaves the screen, in case it never returns", async () => {
  sync.edit(documentWith("Thor"));
  const leaving = sync.pause();
  expect(titlesIn(drafts.find(MEMBER)?.document)).toEqual(["Thor"]);
  await leaving;
  expect(titlesIn(server.stored.document)).toEqual(["Thor"]);
});
