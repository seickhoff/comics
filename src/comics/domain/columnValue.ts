import type { ColumnKey, ComicBook } from "../../interfaces/ComicBook";
import { isCreditSection, namesIn } from "./credits";

/** What a column holds, for filtering and sorting. The creators' columns are worked out from their roles. */
export function columnValue(comic: ComicBook, key: ColumnKey): string | number | string[] | undefined {
  return isCreditSection(key) ? namesIn(comic.creators ?? [], key) : comic[key];
}
