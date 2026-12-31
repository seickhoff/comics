import { getDefaultSettings } from "../src/config/defaultSettings";
import { describe, expect, it } from "vitest";
import { exportJson, withTimestamp } from "../src/collection/domain/exportFile";
import { restoreDocument } from "../src/collection/domain/collectionDocument";
import {
  comicDate,
  COPIES,
  describeCount,
  issueLabel,
  publisherLine,
  spokenTitle,
} from "../src/comics/domain/comicFormat";
import { Deletion } from "../src/comics/domain/deletion";
import { decadeFilter, describeFilter, exactFilters } from "../src/comics/domain/filters";
import {
  calculateHeatmapData,
  getBusiestMonth,
  getBusiestYear,
  glowLightness,
  heatLightness,
  yearsCovered,
} from "../src/comics/domain/heatmap";
import { rankCollection } from "../src/comics/domain/rankings";
import { indexComics, searchComics } from "../src/comics/domain/search";
import { calculateStatistics } from "../src/comics/domain/statistics";
import { NO_FILTERS } from "../src/comics/domain/filters";
import { comic } from "./support/fakes";

const spidey = comic({
  title: "Spider-Man",
  issue: "12",
  year: "1964",
  month: "05",
  value: "50",
  creators: [{ name: "Stan Lee", role: "WRITER" }],
});
const batman = comic({ title: "Batman", publisher: "DC", year: "1940", month: "4", value: "10", quantity: 2 });
const undated = comic({ title: "Thor", year: "", month: "", value: "oops" });

describe("describing comics", () => {
  it("names them in plain words", () => {
    expect([issueLabel(spidey), publisherLine(spidey), comicDate(spidey)]).toEqual(["#12", "Marvel, v1", "May 1964"]);
    expect([describeCount(1, COPIES), describeCount(1200, COPIES)]).toEqual(["1 copy", "1,200 copies"]);
  });
  it.each([
    ["Uncanny X-Men The", "The Uncanny X-Men"],
    ["Draft, The", "The Draft"],
    ["The Avengers", "The Avengers"],
    ["Last of The Viking Heroes", "Last of The Viking Heroes"],
    ["", ""],
  ])("says %j as %j", (filed, spoken) => expect(spokenTitle(filed)).toBe(spoken));
});

describe("searching", () => {
  const index = indexComics([spidey, batman]);
  it("finds every word in any order", () => expect(searchComics(index, "lee #12 SPIDER")).toEqual([spidey]));
  it("needs all of the words", () => expect(searchComics(index, "spider batman")).toEqual([]));
  it("shows everything for a blank search", () => expect(searchComics(index, "  ")).toEqual([spidey, batman]));
});

describe("filters", () => {
  it("match a whole value, even one that looks like a pattern", () => {
    const { title } = exactFilters({ title: "What If? (1977)", issue: "" });
    expect(new RegExp(title).test("What If? (1977)")).toBe(true);
    expect(new RegExp(title).test("What If? (1977) Annual")).toBe(false);
    expect(describeFilter(title)).toBe("What If? (1977)");
  });
  it("read decades back in plain words", () => expect(describeFilter(decadeFilter("1960s").year)).toBe("1960s"));
  it("never change the shared empty filters", () => expect(NO_FILTERS).toEqual({}));
});

describe("deleting", () => {
  it("puts comics back in place, keeping what changed since", () => {
    const deletion = new Deletion([spidey, batman, undated], new Set([batman.uuid]));
    expect(deletion.remaining).toEqual([spidey, undated]);
    expect(deletion.describe()).toBe("Deleted Batman");
    const edited = { ...spidey, value: "99" };
    const added = comic({ title: "New" });
    expect(deletion.undoIn([edited, undated, added])).toEqual([edited, batman, undated, added]);
  });
});

describe("summing up", () => {
  const statistics = calculateStatistics([batman, spidey, undated]);
  it("counts value, titles, decades and duplicates", () => {
    expect(statistics).toMatchObject({ totalValue: 60, averageValue: 20, totalTitles: 3 });
    expect(statistics.comicsByDecade).toEqual([
      { decade: "1940s", count: 1 },
      { decade: "1960s", count: 1 },
    ]);
    expect(statistics.allDuplicates.map(({ title, count }) => [title, count])).toEqual([["Batman", 2]]);
  });
  it("ranks the most valuable first and leaves out empty rankings", () => {
    const rankings = rankCollection(statistics);
    expect(rankings.find(({ id }) => id === "valuable")?.items[0]).toMatchObject({
      label: "Spider-Man",
      labelEnd: "#12",
      comic: spidey,
    });
    expect(rankings.map(({ id }) => id)).not.toContain("artists");
    expect(rankings.find(({ id }) => id === "valuable")?.items).toHaveLength(2);
  });
  it("handles an empty collection", () => {
    expect(calculateStatistics([])).toMatchObject({ totalValue: 0, averageValue: 0, totalTitles: 0 });
  });
});

describe("the heatmap", () => {
  const heatmap = calculateHeatmapData([spidey, spidey, batman, undated, comic({ month: "13" })]);
  it("counts only comics with a real date", () => expect([...heatmap.keys()].sort()).toEqual([1940, 1964]));
  it("darkens busy months, and brightens them on a dark background", () => {
    const settings = getDefaultSettings();
    expect(heatLightness(1, settings)).toBeLessThan(heatLightness(0, settings));
    expect(glowLightness(1, settings)).toBeGreaterThan(glowLightness(0, settings));
  });
  it("keeps quiet months visible on a dark background when the darkest shade is nearly black", () => {
    const nearlyBlack = { ...getDefaultSettings(), heatmapColorLightnessMin: 5 };
    expect(glowLightness(0, nearlyBlack)).toBeGreaterThan(nearlyBlack.heatmapColorLightnessMin);
  });
  it("covers the empty years between", () => expect(yearsCovered(heatmap)).toHaveLength(25));
  it("knows its busiest times", () => {
    expect(getBusiestMonth(heatmap)).toEqual({ month: "May 1964", count: 2 });
    expect(getBusiestYear(heatmap)).toEqual({ year: 1964, count: 2 });
    expect(getBusiestMonth(new Map())).toBeUndefined();
  });
});

describe("the export file", () => {
  const now = new Date(2026, 0, 31, 9, 5, 0);
  it("replaces an older timestamp", () => {
    expect(withTimestamp("comics.json", now)).toBe("comics-2026-01-31-09-05-00.json");
    expect(withTimestamp("comics-2020-12-01-01-01-01.json", now)).toBe("comics-2026-01-31-09-05-00.json");
    expect(withTimestamp("comics", now)).toBe("comics-2026-01-31-09-05-00.json");
  });
  it("restores to the same collection", () => {
    const document = restoreDocument({ comics: [spidey, batman] });
    const file = JSON.parse(exportJson({ ...document, filters: NO_FILTERS }, now));
    expect(restoreDocument(file).comics).toEqual(document.comics);
  });
});
