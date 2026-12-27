import { describe, expect, it } from "vitest";
import { restoreDocument } from "../src/collection/domain/collectionDocument";
import { issueLines } from "../src/comics/domain/issueLines";
import { indexComics, searchComics } from "../src/comics/domain/search";
import { applySplit, canSplit, splitOffCopy } from "../src/comics/domain/splitting";
import { coverPriceLabel, versionLabel } from "../src/comics/domain/version";
import { normalizeComicBook } from "../src/utils/normalizeComicBook";
import { comic } from "./support/fakes";

const newsstand = { distribution: "Newsstand", coverPrice: "0.35", coverCurrency: "USD" };

describe("a comic's version", () => {
  it.each([
    ["0.35", "USD", "35¢"],
    ["1.95", "CAD", "$1.95 CAD"],
    ["0.10", "GBP", "10p"],
    ["9d", "GBP", "9d"],
    ["", "USD", ""],
  ])("shows a cover price of %j %s as %j", (coverPrice, coverCurrency, label) =>
    expect(coverPriceLabel({ coverPrice, coverCurrency })).toBe(label)
  );
  it("is described from its fields", () => {
    expect(versionLabel({ ...newsstand, printing: "2nd" })).toBe("Newsstand · 35¢ · 2nd printing");
    expect(versionLabel({ printing: "Reprint" })).toBe("Reprint");
    expect(versionLabel(comic())).toBe("");
  });
  it("can be searched for", () => {
    const comics = [comic({ issue: "1", ...newsstand }), comic({ issue: "2" })];
    expect(searchComics(indexComics(comics), "newsstand 35¢")).toEqual([comics[0]]);
  });
});

describe("saving versions", () => {
  it("tidies the price and assumes US dollars", () =>
    expect(normalizeComicBook({ coverPrice: ".3" })).toMatchObject({ coverPrice: "0.30", coverCurrency: "USD" }));
  it("keeps no currency without a price", () =>
    expect(normalizeComicBook({ coverCurrency: "CAD" }).coverCurrency).toBeUndefined());
  it("leaves comics saved before versions existed exactly as they were", () => {
    const saved = JSON.stringify(restoreDocument({ comics: [comic()] }).comics);
    expect(saved).not.toMatch(/distribution|printing|cover/);
  });
});

describe("splitting off a copy", () => {
  const row = comic({ title: "Star Wars", quantity: 4, value: "20.00" });
  const other = comic({ title: "Thor" });
  it("keeps the number of copies and the total value", () => {
    const comics = applySplit([row, other], splitOffCopy(row, "new"));
    expect(comics.map(({ uuid, quantity, value }) => [uuid, quantity, value])).toEqual([
      [row.uuid, 3, "20.00"],
      ["new", 1, ""],
      [other.uuid, 1, ""],
    ]);
  });
  it("needs more than one copy", () => expect([canSplit(row), canSplit(other)]).toEqual([true, false]));
});

describe("the Overstreet report's lines", () => {
  const issue = (number: string, fields = {}) => comic({ issue: number, value: "2.00", ...fields });
  it("joins neighbors of the same value", () =>
    expect(issueLines(["5", "2", "1", "3"].map((number) => issue(number)))).toEqual([
      { label: "1-3, 5", value: "2.00" },
    ]));
  it("keeps versions of the same value apart", () =>
    expect(issueLines([issue("1"), issue("1", newsstand), issue("2")]).map(({ label }) => label)).toEqual([
      "1",
      "1 Newsstand 35¢",
      "2",
    ]));
  it("lists a repeated copy once, and unnumbered issues last", () =>
    expect(issueLines([issue("Annual"), issue("1"), issue("1")]).map(({ label }) => label)).toEqual(["1", "Annual"]));
  it("names an issue without a number", () => expect(issueLines([issue("")])[0].label).toBe("No Number"));
});
