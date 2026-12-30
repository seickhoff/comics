import { describe, expect, it } from "vitest";
import { calculateStatistics } from "../src/comics/domain/statistics";
import { compareNames, naturalName, naturalNames, sortName } from "../src/comics/domain/personName";
import type { ComicBook } from "../src/interfaces/ComicBook";
import { loadCollectionData } from "../src/utils/collectionLoader";
import { comic } from "./support/fakes";

describe("a person's name", () => {
  it.each([
    ["Colan, Gene", "Gene Colan"],
    ["Gene Colan", "Gene Colan"],
    [" Colan ,  Gene ", "Gene Colan"],
    ["Romita Jr, John", "John Romita Jr"],
    ["Romita, John, Jr.", "John Romita Jr."],
    ["John Romita, Jr.", "John Romita Jr."],
    ["De La Rosa, Sam", "Sam De La Rosa"],
    ["Colan,", "Colan"],
    ["Lee, Kirby, Ditko", "Lee, Kirby, Ditko"],
    ["", ""],
  ])("%j is said %j", (name, natural) => expect(naturalName(name)).toBe(natural));

  it.each([
    ["Gene Colan", "Colan, Gene"],
    ["John Romita Jr.", "Romita, John, Jr."],
    ["Sam De La Rosa", "De La Rosa, Sam"],
    ["Van Morrison", "Morrison, Van"],
    ["Arthur Conan Doyle", "Doyle, Arthur Conan"],
    ["Moebius", "Moebius"],
    ["Colan, Gene", "Colan, Gene"],
    ["", ""],
  ])("%j is filed %j", (name, filed) => expect(sortName(name)).toBe(filed));

  it("sorts by last name, then first", () =>
    expect(
      ["John Romita Jr", "Walt Simonson", "Neal Adams", "John Romita", "Louise Simonson"].sort(compareNames)
    ).toEqual(["Neal Adams", "John Romita", "John Romita Jr", "Louise Simonson", "Walt Simonson"]));
  it("lists a person once", () => expect(naturalNames(["Lee, Stan", "Stan Lee"])).toEqual(["Stan Lee"]));
  it("breaks ties in the rankings by last name", () => {
    const { allWriters } = calculateStatistics([comic({ writer: ["Alan Moore", "Stan Lee", "Zed Adams"] })]);
    expect(allWriters.map(({ name }) => name)).toEqual(["Zed Adams", "Stan Lee", "Alan Moore"]);
  });
});

it("imports names in their natural form", () => {
  let imported: ComicBook[] = [];
  const setJsonData = (comics: ComicBook[]) => void (imported = comics);
  loadCollectionData({ comics: [comic({ writer: ["Lee, Stan"], artist: ["Colan, Gene"] })] }, { setJsonData });
  expect(imported[0]).toMatchObject({ writer: ["Stan Lee"], artist: ["Gene Colan"] });
});
