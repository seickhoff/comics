import type { ComicBook } from "../../interfaces/ComicBook";
import { getComicKey } from "../../utils/comicKeys";
import { spokenTitle } from "./comicFormat";

/** Comics taken out of a collection, remembered well enough to put them back. */
export class Deletion {
  readonly #before: readonly ComicBook[];
  readonly #keys: ReadonlySet<string>;

  constructor(before: readonly ComicBook[], keys: ReadonlySet<string>) {
    this.#before = before;
    this.#keys = keys;
  }

  get remaining(): ComicBook[] {
    return this.#before.filter((comic) => !this.#isDeleted(comic));
  }

  describe(): string {
    const deleted = this.#before.filter((comic) => this.#isDeleted(comic));
    return deleted.length === 1 ? `Deleted ${spokenTitle(deleted[0].title)}` : `Deleted ${deleted.length} comics`;
  }

  /** The deleted comics where they were, among whatever else has changed since. */
  undoIn(now: readonly ComicBook[]): ComicBook[] {
    const current = new Map(now.map((comic) => [getComicKey(comic), comic]));
    const known = new Set(this.#before.map(getComicKey));
    const kept = this.#before.flatMap(
      (comic) => current.get(getComicKey(comic)) ?? (this.#isDeleted(comic) ? comic : [])
    );
    return [...kept, ...now.filter((comic) => !known.has(getComicKey(comic)))];
  }

  #isDeleted(comic: ComicBook): boolean {
    return this.#keys.has(getComicKey(comic));
  }
}
