import type { ComicBook } from "../../interfaces/ComicBook";
import { versionLabel } from "./version";

/** Every comic with the text that a search looks through. */
export type SearchIndex = ReadonlyMap<ComicBook, string>;

const BETWEEN_WORDS = /[\s,]+/;

export function indexComics(comics: readonly ComicBook[]): SearchIndex {
  return new Map(comics.map((comic) => [comic, searchableText(comic)]));
}

/** Comics with every word of the search somewhere in them, so "spider 12 marvel" works. */
export function searchComics(index: SearchIndex, search: string): ComicBook[] {
  const words = search.toLowerCase().split(BETWEEN_WORDS).filter(Boolean);
  return [...index].filter(([, text]) => words.every((word) => text.includes(word))).map(([comic]) => comic);
}

function searchableText(comic: ComicBook): string {
  const { title, issue, publisher, year, type, condition, creators = [], comments } = comic;
  const about = [publisher, year, type, versionLabel(comic), condition];
  const fields = [title, issue && `#${issue}`, ...about, ...creators.map(({ name }) => name), comments];
  return fields.flat().filter(Boolean).join(" ").toLowerCase();
}
