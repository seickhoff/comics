import type { ComicBook } from "../../interfaces/ComicBook";

interface Edit {
  readonly before: ComicBook;
  readonly after: ComicBook;
}

const OWN_PHOTO = /^photo-/;

/** Whether a cover is a photo of the person's own copy, rather than the Grand Comics Database's picture. */
export function isOwnPhoto(coverId: string): boolean {
  return OWN_PHOTO.test(coverId);
}

/** The database's cover belongs to one issue, so a comic that becomes another issue loses it. A photo stays. */
export function dropStaleCover({ before, after }: Edit): ComicBook {
  const isStale = before.issue !== after.issue && !!after.coverId && !isOwnPhoto(after.coverId);
  return isStale ? { ...after, coverId: undefined } : after;
}

export function coverPath(coverId: string): string {
  return `/api/covers/${encodeURIComponent(coverId)}`;
}
