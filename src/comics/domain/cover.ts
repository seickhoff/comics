import type { ComicBook } from "../../interfaces/ComicBook";

interface Edit {
  readonly before: ComicBook;
  readonly after: ComicBook;
}

/** A cover belongs to one issue, so a comic that becomes another issue loses it. */
export function dropStaleCover({ before, after }: Edit): ComicBook {
  return before.issue === after.issue ? after : { ...after, coverId: undefined };
}

export function coverPath(coverId: string): string {
  return `/api/covers/${encodeURIComponent(coverId)}`;
}
