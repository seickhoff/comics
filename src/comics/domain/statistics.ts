import type { ComicBook } from "../../interfaces/ComicBook";
import { dollarsOf, totalDollars } from "./comicFormat";
import { namesIn, type CreditSectionKey } from "./credits";
import { compareNames } from "./personName";

export interface Tally {
  readonly name: string;
  readonly count: number;
}

export interface TitleTally {
  readonly title: string;
  readonly publisher: string;
  readonly volume: string;
  readonly count: number;
}

const YEARS_PER_DECADE = 10;
const UNKNOWN_CONDITION = "Unknown";

export type CollectionStatistics = ReturnType<typeof calculateStatistics>;

export function calculateStatistics(comics: readonly ComicBook[]) {
  const totalValue = totalDollars(comics);
  const allTitlesByCount = tallyTitles(comics);
  return {
    totalValue,
    averageValue: comics.length > 0 ? totalValue / comics.length : 0,
    totalTitles: allTitlesByCount.length,
    allValuableComics: [...comics].sort((a, b) => dollarsOf(b) - dollarsOf(a)),
    allTitlesByCount,
    allWriters: tallyPeople(comics, "writer"),
    allArtists: tallyPeople(comics, "artist"),
    allCoverArtists: tallyPeople(comics, "coverArtist"),
    allPublishers: tally(comics.map((comic) => comic.publisher)),
    conditionBreakdown: tallyConditions(comics),
    comicsByDecade: tallyDecades(comics),
    allDuplicates: findDuplicates(comics),
  };
}

/** How often each name appears, the most frequent first. Blank names are left out. */
function tally(names: readonly string[]): Tally[] {
  const counts = new Map<string, number>();
  names.filter(Boolean).forEach((name) => counts.set(name, (counts.get(name) ?? 0) + 1));
  return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
}

/** How many comics each person worked on. Equal counts go by last name. */
function tallyPeople(comics: readonly ComicBook[], section: CreditSectionKey): Tally[] {
  const names = comics.flatMap(({ creators = [] }) => namesIn(creators, section));
  return tally(names).sort((a, b) => b.count - a.count || compareNames(a.name, b.name));
}

/** Two series can share a name, so publisher and volume tell them apart. */
function tallyTitles(comics: readonly ComicBook[]): TitleTally[] {
  const series = comics.map(({ title, publisher, volume }) => JSON.stringify([title, publisher || "", volume || ""]));
  return tally(series).map(({ name, count }) => {
    const [title, publisher, volume] = JSON.parse(name) as string[];
    return { title, publisher, volume, count };
  });
}

function tallyConditions(comics: readonly ComicBook[]) {
  const conditions = tally(comics.map((comic) => comic.condition || UNKNOWN_CONDITION));
  return conditions.map(({ name, count }) => ({ condition: name, count }));
}

function tallyDecades(comics: readonly ComicBook[]) {
  const years = comics.map((comic) => Number(comic.year)).filter(Boolean);
  return tally(years.map(decadeOf))
    .map(({ name, count }) => ({ decade: name, count }))
    .sort((a, b) => a.decade.localeCompare(b.decade));
}

function decadeOf(year: number): string {
  return `${Math.floor(year / YEARS_PER_DECADE) * YEARS_PER_DECADE}s`;
}

function findDuplicates(comics: readonly ComicBook[]) {
  return comics
    .map((comic) => ({
      comic,
      title: comic.title,
      publisher: comic.publisher || "",
      volume: comic.volume || "",
      issue: comic.issue || "",
      count: Number(comic.quantity),
    }))
    .filter(({ count }) => count > 1)
    .sort((a, b) => b.count - a.count);
}
