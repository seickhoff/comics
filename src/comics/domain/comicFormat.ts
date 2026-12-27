import type { ComicBook } from "../../interfaces/ComicBook";
import { isMonthNumber, MONTHS } from "./months";

const YEAR_DIGITS = 2;

const DOLLARS = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function formatDollars(value: string | number): string {
  return DOLLARS.format(dollarsOf({ value }));
}

/** An empty or unreadable value counts as nothing. */
export function dollarsOf(comic: { value: string | number }): number {
  return Number(comic.value) || 0;
}

export function totalDollars(comics: readonly ComicBook[]): number {
  return comics.reduce((sum, comic) => sum + dollarsOf(comic), 0);
}

/** Collections file "The Avengers" under A, as "Avengers The" or "Avengers, The". */
const FILED_UNDER_NEXT_WORD = /^(.+?),? The$/;

/** A title as people say it: "Uncanny X-Men The" reads "The Uncanny X-Men". */
export function spokenTitle(title: string): string {
  return title.replace(FILED_UNDER_NEXT_WORD, "The $1");
}

/** "#12" in a series' main run, or "Annual #1" outside it. */
export function issueLabel({ type, issue }: Pick<ComicBook, "type" | "issue">): string {
  return [type, issue && `#${issue}`].filter(Boolean).join(" ");
}

/** "Marvel, v1" */
export function publisherLine(comic: Pick<ComicBook, "publisher" | "volume">): string {
  return [comic.publisher, comic.volume && `v${comic.volume}`].filter(Boolean).join(", ");
}

/** "Mar 1963" */
export function comicDate(comic: Pick<ComicBook, "month" | "year">): string {
  return [MONTHS[Number(comic.month) - 1], comic.year].filter(Boolean).join(" ");
}

/** "3/63", or just "1963" when the month is unknown. */
export function shortDate({ month, year }: Pick<ComicBook, "month" | "year">): string {
  const monthNumber = Number(month);
  return year && isMonthNumber(monthNumber) ? `${monthNumber}/${year.slice(-YEAR_DIGITS)}` : year;
}

export interface CountedNoun {
  readonly one: string;
  readonly many: string;
}

export const COMICS: CountedNoun = { one: "comic", many: "comics" };
export const ISSUES: CountedNoun = { one: "issue", many: "issues" };
export const COPIES: CountedNoun = { one: "copy", many: "copies" };

export function describeCount(count: number, noun: CountedNoun): string {
  return `${count.toLocaleString()} ${count === 1 ? noun.one : noun.many}`;
}
