import type { ComicBook } from "../../interfaces/ComicBook";

export interface Split {
  readonly rest: ComicBook;
  readonly copy: ComicBook;
}

export function canSplit(comic: Partial<ComicBook>): boolean {
  return Number(comic.quantity) > 1;
}

/**
 * Takes one copy out of a row of several, so it can have its own condition and version.
 * Its value starts blank: a row's value may cover all its copies, so repeating it would inflate the total.
 */
export function splitOffCopy(comic: ComicBook, copyId: string): Split {
  return {
    rest: { ...comic, quantity: comic.quantity - 1 },
    copy: { ...comic, uuid: copyId, quantity: 1, value: "" },
  };
}

/** The collection with a split row's two halves next to each other. */
export function applySplit(comics: readonly ComicBook[], { rest, copy }: Split): ComicBook[] {
  return comics.flatMap((comic) => (comic.uuid === rest.uuid ? [rest, copy] : [comic]));
}
