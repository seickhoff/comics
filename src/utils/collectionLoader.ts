import { naturalNames } from "../comics/domain/personName";
import { ComicBook, ColumnConfig, ColumnKey } from "../interfaces/ComicBook";
import { AppSettings, SortConfig } from "../interfaces/Settings";
import { normalizeComicBook } from "./normalizeComicBook";
import { sortComics } from "./comicSorting";
import { isExportFormat } from "./exportFormat";
import { getDefaultSettings } from "../config/defaultSettings";

/**
 * Merges saved column configuration with current default columns
 * Ensures new columns added to the app are included in loaded collections
 * Maintains the order from defaultColumns for consistency
 */
export function mergeColumns(savedColumns: ColumnConfig[], defaultColumns: ColumnConfig[]): ColumnConfig[] {
  const savedMap = new Map(savedColumns.map((col) => [col.key, col]));

  // Use default column order, but preserve visibility settings from saved config
  return defaultColumns.map((defaultCol) => {
    const savedCol = savedMap.get(defaultCol.key);
    return savedCol || defaultCol;
  });
}

export interface CollectionLoaderSetters {
  setJsonData: (data: ComicBook[]) => void;
  setFileName?: (name: string) => void;
  setColumns?: (cols: ColumnConfig[]) => void;
  setMobileColumns?: (cols: ColumnConfig[]) => void;
  setDesktopColumns?: (cols: ColumnConfig[]) => void;
  setFilters?: (filters: Record<ColumnKey, string>) => void;
  setUseOrFiltering?: (val: boolean) => void;
  setTableSortConfig?: (config: Record<string, SortConfig>) => void;
  setMobileTableSortConfig?: (config: Record<string, SortConfig>) => void;
  setDesktopTableSortConfig?: (config: Record<string, SortConfig>) => void;
  setSettings?: (settings: AppSettings) => void;
  defaultColumns?: ColumnConfig[];
  defaultMobileColumns?: ColumnConfig[];
  defaultDesktopColumns?: ColumnConfig[];
}

export interface LoadCollectionResult {
  success: boolean;
  count: number;
  error?: string;
}

/** Files may hold names as "Colan, Gene", but the collection keeps them as "Gene Colan". */
function importComic(raw: Partial<ComicBook>): ComicBook {
  const comic = normalizeComicBook(raw);
  return { ...comic, writer: naturalNames(comic.writer ?? []), artist: naturalNames(comic.artist ?? []) };
}

/**
 * Load collection data from parsed JSON
 * Handles both new ExportFormat and legacy array format
 */
export function loadCollectionData(
  rawData: unknown,
  setters: CollectionLoaderSetters,
  filename?: string
): LoadCollectionResult {
  try {
    // Check if it's the new format or legacy format
    if (isExportFormat(rawData)) {
      // New format: restore all app context settings
      const normalized = rawData.comics.map(importComic);
      const sorted = sortComics(normalized);
      setters.setJsonData(sorted);

      // Restore app context settings if setters provided
      // Merge saved columns with defaults to include any new columns added to the app
      if (rawData.columns && setters.setColumns && setters.defaultColumns) {
        setters.setColumns(mergeColumns(rawData.columns, setters.defaultColumns));
      }
      if (rawData.mobileColumns && setters.setMobileColumns && setters.defaultMobileColumns) {
        setters.setMobileColumns(mergeColumns(rawData.mobileColumns, setters.defaultMobileColumns));
      }
      if (rawData.desktopColumns && setters.setDesktopColumns && setters.defaultDesktopColumns) {
        setters.setDesktopColumns(mergeColumns(rawData.desktopColumns, setters.defaultDesktopColumns));
      }
      if (rawData.filters && setters.setFilters) {
        setters.setFilters(rawData.filters);
      }
      if (typeof rawData.useOrFiltering === "boolean" && setters.setUseOrFiltering) {
        setters.setUseOrFiltering(rawData.useOrFiltering);
      }
      if (rawData.tableSortConfig && setters.setTableSortConfig) {
        setters.setTableSortConfig(rawData.tableSortConfig);
      }
      if (rawData.mobileTableSortConfig && setters.setMobileTableSortConfig) {
        setters.setMobileTableSortConfig(rawData.mobileTableSortConfig);
      }
      if (rawData.desktopTableSortConfig && setters.setDesktopTableSortConfig) {
        setters.setDesktopTableSortConfig(rawData.desktopTableSortConfig);
      }
      if (rawData.settings && setters.setSettings) {
        setters.setSettings({ ...getDefaultSettings(), ...rawData.settings });
      }

      // Set filename if provided
      if (filename && setters.setFileName) {
        setters.setFileName(filename);
      }

      return { success: true, count: sorted.length };
    } else {
      // Legacy format: just an array of comics
      // Anything else would load as an empty collection and be saved over the real one
      if (!Array.isArray(rawData)) {
        return { success: false, count: 0, error: "That JSON is not a comic collection." };
      }
      const normalized = rawData.map(importComic);
      const sorted = sortComics(normalized);
      setters.setJsonData(sorted);

      // Set filename if provided
      if (filename && setters.setFileName) {
        setters.setFileName(filename);
      }

      return { success: true, count: sorted.length };
    }
  } catch (error) {
    console.error("Error loading collection data:", error);
    return { success: false, count: 0, error: String(error) };
  }
}
