import { describe, expect, it } from "vitest";
import { applyBatchCredits, sharedCredits } from "../src/comics/domain/batchCredits";
import { columnValue } from "../src/comics/domain/columnValue";
import {
  CREATOR_ROLE,
  CREDIT_SECTIONS,
  describeCredits,
  nameCreators,
  namesIn,
  toggleRole,
  type CreatorRole,
  type Credit,
} from "../src/comics/domain/credits";
import { rankCollection } from "../src/comics/domain/rankings";
import { indexComics, searchComics } from "../src/comics/domain/search";
import { calculateStatistics } from "../src/comics/domain/statistics";
import { restoreDocument, type SavedDocument } from "../src/collection/domain/collectionDocument";
import { BATCH_MARKERS } from "../src/config/constants";
import { normalizeComicBook } from "../src/utils/normalizeComicBook";
import { comic } from "./support/fakes";

const credit = (name: string, role: CreatorRole): Credit => ({ name, role });
const dematteis = credit("J.M. DeMatteis", CREATOR_ROLE.writer);
const gammill = credit("Kerry Gammill", CREATOR_ROLE.artist);
const esposito = credit("Mike Esposito", CREATOR_ROLE.inker);
const cover = credit("Bob Layton", CREATOR_ROLE.coverArtist);
const marvelTeamUp = [dematteis, gammill, esposito, cover];

describe("credits", () => {
  it("put every role in exactly one section", () => {
    const roles = Object.values(CREDIT_SECTIONS).flatMap(({ general, specific }) => [general, ...specific]);
    expect([...roles].sort()).toEqual(Object.values(CREATOR_ROLE).sort());
  });
  it("count pencilers and inkers as artists, but not cover artists", () =>
    expect(namesIn(marvelTeamUp, "artist")).toEqual(["Kerry Gammill", "Mike Esposito"]));
  it("say what someone did when it is known", () =>
    expect(describeCredits(marvelTeamUp, "artist")).toEqual(["Kerry Gammill", "Mike Esposito (inks)"]));
  it("add people without a specific role, keep the others' roles, and leave other sections alone", () =>
    expect(nameCreators(marvelTeamUp, { section: "artist", names: ["Mike Esposito", "Sal Buscema"] })).toEqual([
      dematteis,
      cover,
      esposito,
      credit("Sal Buscema", CREATOR_ROLE.artist),
    ]));
});

describe("choosing a role", () => {
  const pencils = credit("Kerry Gammill", CREATOR_ROLE.penciler);
  const inks = credit("Kerry Gammill", CREATOR_ROLE.inker);
  it("replaces the general role", () => expect(toggleRole([gammill], pencils)).toEqual([pencils]));
  it("allows several", () => expect(toggleRole([pencils], inks)).toEqual([pencils, inks]));
  it("goes back to the general role when the last is taken away", () =>
    expect(toggleRole([inks], inks)).toEqual([gammill]));
  it("keeps everyone in their place", () =>
    expect(namesIn(toggleRole(marvelTeamUp, pencils), "artist")).toEqual(["Kerry Gammill", "Mike Esposito"]));
});

describe("reading saved creators", () => {
  const saved = { ...comic(), writer: ["J.M. DeMatteis"], artist: ["Kerry Gammill", " "] };
  it("turns the old writers and artists into credits", () => {
    const [restored] = restoreDocument({ comics: [saved] } as SavedDocument).comics;
    expect(restored.creators).toEqual([dematteis, gammill]);
    expect(restored).not.toHaveProperty("writer");
    expect(restored).not.toHaveProperty("artist");
  });
  it("keeps today's credits exactly", () =>
    expect(normalizeComicBook(comic({ creators: marvelTeamUp })).creators).toEqual(marvelTeamUp));
  it("copes with an unknown role, a repeat and nonsense", () => {
    const creators = [{ name: "Sam", role: "CATERER" }, dematteis, dematteis, {}, undefined] as Credit[];
    expect(normalizeComicBook({ creators }).creators).toEqual([credit("Sam", CREATOR_ROLE.other), dematteis]);
  });
});

describe("editing many comics' creators", () => {
  const clear = credit(BATCH_MARKERS.CLEAR_FIELD, CREATOR_ROLE.artist);
  const lee = credit("Stan Lee", CREATOR_ROLE.writer);
  it("shows only the sections they all share", () =>
    expect(sharedCredits([marvelTeamUp, [lee, esposito, gammill]])).toEqual([gammill, esposito]));
  it("tells roles apart when comparing", () =>
    expect(sharedCredits([[gammill], [credit("Kerry Gammill", CREATOR_ROLE.penciler)]])).toEqual([]));
  it("changes the writers without touching anyone else", () =>
    expect(applyBatchCredits(marvelTeamUp, [lee])).toEqual([gammill, esposito, cover, lee]));
  it("clears one section", () => expect(applyBatchCredits(marvelTeamUp, [clear])).toEqual([dematteis, cover]));
  it("changes nothing when left empty", () => expect(applyBatchCredits(marvelTeamUp, [])).toEqual(marvelTeamUp));
});

describe("using credits", () => {
  const both = [credit("Frank Miller", CREATOR_ROLE.penciler), credit("Frank Miller", CREATOR_ROLE.inker)];
  const comics = [comic({ creators: marvelTeamUp }), comic({ issue: "2", creators: both })];
  it("fills the creators' columns", () => {
    expect(columnValue(comics[0], "writer")).toEqual(["J.M. DeMatteis"]);
    expect(columnValue(comics[0], "coverArtist")).toEqual(["Bob Layton"]);
    expect(columnValue(comics[0], "title")).toBe("Hulk");
  });
  it("counts someone once per comic, and covers on their own", () => {
    const { allArtists, allCoverArtists } = calculateStatistics(comics);
    expect(allArtists).toContainEqual({ name: "Frank Miller", count: 1 });
    expect(allArtists.map(({ name }) => name)).not.toContain("Bob Layton");
    expect(allCoverArtists).toEqual([{ name: "Bob Layton", count: 1 }]);
  });
  it("ranks cover artists when there are any", () => {
    const idsFor = (index: number) => rankCollection(calculateStatistics([comics[index]])).map(({ id }) => id);
    expect(idsFor(0)).toContain("cover-artists");
    expect(idsFor(1)).not.toContain("cover-artists");
  });
  it("finds a comic by anyone who worked on it", () =>
    expect(searchComics(indexComics(comics), "esposito, mike")).toEqual([comics[0]]));
});
