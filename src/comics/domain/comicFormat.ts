import type { ComicBook } from "../../interfaces/ComicBook";
import { MONTHS } from "./months";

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

/** "The Amazing Spider-Man #12" */
export function comicName(comic: Pick<ComicBook, "title" | "issue">): string {
  return [comic.title, issueLabel(comic)].filter(Boolean).join(" ");
}

/** "#12", or nothing for a comic without a number. */
export function issueLabel({ issue }: Pick<ComicBook, "issue">): string {
  return issue ? `#${issue}` : "";
}

/** "Marvel, v1" */
export function publisherLine(comic: Pick<ComicBook, "publisher" | "volume">): string {
  return [comic.publisher, comic.volume && `v${comic.volume}`].filter(Boolean).join(", ");
}

/** "Mar 1963" */
export function comicDate(comic: Pick<ComicBook, "month" | "year">): string {
  return [MONTHS[Number(comic.month) - 1], comic.year].filter(Boolean).join(" ");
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
