import type { ComicBook } from "../../interfaces/ComicBook";
import {
  COPIES,
  describeCount,
  dollarsOf,
  formatDollars,
  issueLabel,
  ISSUES,
  publisherLine,
  spokenTitle,
} from "./comicFormat";
import { decadeFilter, exactFilters, type Filters } from "./filters";
import type { CollectionStatistics, Tally } from "./statistics";
import { versionLabel } from "./version";

export interface RankedItem {
  readonly label: string;
  /** An issue number, which must stay readable however long the label is. */
  readonly labelEnd?: string;
  readonly detail?: string;
  readonly value: string;
  /** Shows just this item's comics. */
  readonly filters: Filters;
  /** Present when the item is one comic rather than a group of them. */
  readonly comic?: ComicBook;
}

export interface Ranking {
  readonly id: string;
  readonly title: string;
  readonly items: RankedItem[];
}

type Series = Pick<ComicBook, "title" | "publisher" | "volume">;

/** The collection's rankings, leaving out any with nothing in them. */
export function rankCollection(statistics: CollectionStatistics): Ranking[] {
  const rankings: Ranking[] = [
    { id: "valuable", title: "Most Valuable", items: statistics.allValuableComics.filter(dollarsOf).map(rankByValue) },
    { id: "titles", title: "Titles", items: statistics.allTitlesByCount.map(rankTitle) },
    { id: "writers", title: "Writers", items: statistics.allWriters.map(rankName("writer")) },
    { id: "artists", title: "Artists", items: statistics.allArtists.map(rankName("artist")) },
    { id: "cover-artists", title: "Cover Artists", items: statistics.allCoverArtists.map(rankName("coverArtist")) },
    { id: "publishers", title: "Publishers", items: statistics.allPublishers.map(rankName("publisher")) },
    { id: "conditions", title: "Condition", items: statistics.conditionBreakdown.map(rankCondition) },
    { id: "decades", title: "Decades", items: statistics.comicsByDecade.map(rankDecade) },
    { id: "duplicates", title: "Duplicates", items: statistics.allDuplicates.map(rankDuplicate) },
  ];
  return rankings.filter(({ items }) => items.length > 0);
}

function rankByValue(comic: ComicBook): RankedItem {
  return { ...describeCopy(comic), value: formatDollars(comic.value) };
}

function rankDuplicate({ comic, count }: { comic: ComicBook; count: number }): RankedItem {
  return { ...describeCopy(comic), value: describeCount(count, COPIES) };
}

function rankTitle({ title, publisher, volume, count }: Series & { count: number }): RankedItem {
  return {
    label: spokenTitle(title),
    detail: publisherLine({ publisher, volume }),
    value: describeCount(count, ISSUES),
    filters: exactFilters({ title, publisher, volume }),
  };
}

function rankName(field: "writer" | "artist" | "coverArtist" | "publisher"): (tally: Tally) => RankedItem {
  return ({ name, count }) => ({
    label: name,
    value: count.toLocaleString(),
    filters: exactFilters({ [field]: name }),
  });
}

function rankCondition({ condition, count }: { condition: string; count: number }): RankedItem {
  return { label: condition, value: count.toLocaleString(), filters: exactFilters({ condition }) };
}

function rankDecade({ decade, count }: { decade: string; count: number }): RankedItem {
  return { label: decade, value: count.toLocaleString(), filters: decadeFilter(decade) };
}

function describeCopy(comic: ComicBook): Omit<RankedItem, "value"> {
  const { title, publisher, volume, issue } = comic;
  return {
    comic,
    label: spokenTitle(title),
    labelEnd: issueLabel(comic),
    detail: [publisherLine(comic), versionLabel(comic)].filter(Boolean).join(" · "),
    filters: exactFilters({ title, publisher, volume, issue }),
  };
}
