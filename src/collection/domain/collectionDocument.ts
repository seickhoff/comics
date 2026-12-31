import { defaultColumns, defaultDesktopColumns, defaultMobileColumns } from "../../config/columnDefaults";
import { APP_CONFIG } from "../../config/constants";
import { getDefaultSettings } from "../../config/defaultSettings";
import type { ColumnConfig, ComicBook } from "../../interfaces/ComicBook";
import type { AppSettings, SortConfig } from "../../interfaces/Settings";
import { mergeColumns } from "../../utils/collectionLoader";
import { normalizeComicBook } from "../../utils/normalizeComicBook";

/**
 * Goes up when the app starts saving something that its older versions would lose, so that the server can
 * refuse their saves. 2: a comic's writers and artists became one list of creators.
 */
export const COLLECTION_FORMAT = 2;
const FIRST_FORMAT = 1;

/**
 * What is saved to the account. Filters are left out on purpose: they are what one device is looking at
 * right now, and restoring them elsewhere would hide comics for no visible reason.
 */
export interface CollectionDocument {
  format: number;
  fileName: string;
  columns: ColumnConfig[];
  mobileColumns: ColumnConfig[];
  desktopColumns: ColumnConfig[];
  useOrFiltering: boolean;
  tableSortConfig: Record<string, SortConfig>;
  mobileTableSortConfig: Record<string, SortConfig>;
  desktopTableSortConfig: Record<string, SortConfig>;
  settings: AppSettings;
  comics: ComicBook[];
}

/** A document as it was saved, perhaps before some of today's fields existed. */
export type SavedDocument = Partial<CollectionDocument>;

/** A complete document from a saved one, filling in whatever has been added to the app since. */
export function restoreDocument(saved: SavedDocument = {}): CollectionDocument {
  return {
    format: COLLECTION_FORMAT,
    fileName: saved.fileName ?? APP_CONFIG.DEFAULT_FILENAME,
    columns: mergeColumns(saved.columns ?? [], defaultColumns),
    mobileColumns: mergeColumns(saved.mobileColumns ?? [], defaultMobileColumns),
    desktopColumns: mergeColumns(saved.desktopColumns ?? [], defaultDesktopColumns),
    useOrFiltering: saved.useOrFiltering ?? false,
    tableSortConfig: saved.tableSortConfig ?? {},
    mobileTableSortConfig: saved.mobileTableSortConfig ?? {},
    desktopTableSortConfig: saved.desktopTableSortConfig ?? {},
    settings: { ...getDefaultSettings(), ...saved.settings },
    comics: (saved.comics ?? []).map(normalizeComicBook),
  };
}

/** Whether an older version of the app wrote this, and so may have lost some of what the other one holds. */
export function isOlderFormat(document: SavedDocument, other: SavedDocument = {}): boolean {
  return (document.format ?? FIRST_FORMAT) < (other.format ?? FIRST_FORMAT);
}

/** The content of a document, for telling whether two are the same. Key order matters, so build them alike. */
export function fingerprint(document: CollectionDocument): string {
  return JSON.stringify(document);
}
