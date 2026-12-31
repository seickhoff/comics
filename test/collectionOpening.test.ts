import { beforeEach, describe, expect, it } from "vitest";
import { CollectionOpening } from "../src/collection/application/collectionOpening";
import { WakeUpCall } from "../src/shared/application/wakeUpCall";
import { FAILURE } from "../src/shared/domain/serverFailure";
import { documentWith, FakeDrafts, FakeServer, titlesIn } from "./support/fakes";

const MEMBER = "scott";
const IMMEDIATE = { after: (_milliseconds: number, action: () => void) => (action(), () => {}) };
let server: FakeServer, drafts: FakeDrafts, opening: CollectionOpening;

beforeEach(() => {
  server = new FakeServer();
  drafts = new FakeDrafts();
  opening = new CollectionOpening({ server, drafts, wakeUpCall: new WakeUpCall(IMMEDIATE) });
});

describe("opening a collection", () => {
  it("starts empty before the first save", async () => {
    const { collection } = await opening.open(MEMBER);
    expect(collection).toMatchObject({ revision: 0, hasUnsavedEdits: false, document: { comics: [] } });
  });

  it("restores edits made to the saved revision", async () => {
    server.stored = { revision: 3, document: documentWith("Hulk") };
    drafts.keep(MEMBER, { baseRevision: 3, document: documentWith("Thor") });
    const { collection, droppedEdits } = await opening.open(MEMBER);
    expect(titlesIn(collection.document)).toEqual(["Thor"]);
    expect([collection.hasUnsavedEdits, droppedEdits]).toEqual([true, false]);
  });

  it("drops edits made to an older revision, and says so", async () => {
    server.stored = { revision: 3, document: documentWith("Hulk") };
    drafts.keep(MEMBER, { baseRevision: 2, document: documentWith("Thor") });
    const { collection, droppedEdits } = await opening.open(MEMBER);
    expect(titlesIn(collection.document)).toEqual(["Hulk"]);
    expect([droppedEdits, drafts.find(MEMBER)]).toEqual([true, undefined]);
  });

  it("drops edits from an older version of the app, which could not read the creators", async () => {
    server.stored = { revision: 3, document: documentWith("Hulk") };
    drafts.keep(MEMBER, { baseRevision: 3, document: { ...documentWith("Thor"), format: 1 } });
    const { collection, droppedEdits } = await opening.open(MEMBER);
    expect(titlesIn(collection.document)).toEqual(["Hulk"]);
    expect(droppedEdits).toBe(true);
  });

  it("keeps edits from an older version when the saved collection is just as old", async () => {
    const [saved, edited] = ["Hulk", "Thor"].map((title) => ({ ...documentWith(title), format: 1 }));
    server.stored = { revision: 3, document: saved };
    drafts.keep(MEMBER, { baseRevision: 3, document: edited });
    expect(titlesIn((await opening.open(MEMBER)).collection.document)).toEqual(["Thor"]);
  });

  it("says nothing when the older edits had arrived after all", async () => {
    server.stored = { revision: 3, document: documentWith("Thor") };
    drafts.keep(MEMBER, { baseRevision: 2, document: documentWith("Thor") });
    expect((await opening.open(MEMBER)).droppedEdits).toBe(false);
  });

  it("waits for a sleeping server, but not for a refusal", async () => {
    server.nextFailures = [FAILURE.unreachable, FAILURE.unreachable];
    expect((await opening.open(MEMBER)).collection.revision).toBe(0);
    server.nextFailures = [FAILURE.signedOut];
    await expect(opening.open(MEMBER)).rejects.toMatchObject({ kind: FAILURE.signedOut });
  });
});
