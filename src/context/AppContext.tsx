import { createContext, Dispatch, SetStateAction } from "react";
import type { SaveState } from "../collection/application/collectionSync";
import { ColumnConfig, ColumnKey, ComicBook } from "../interfaces/ComicBook";
import type { AppSettings, SortConfig } from "../interfaces/Settings";

export type { AppSettings, SortConfig, SortDirection } from "../interfaces/Settings";

// Type for the state
export type AppState = {
  // Whether the collection has reached the member's account
  saveState: SaveState;
  /** Saves right away. Answers whether everything reached the server. */
  saveNow: () => Promise<boolean>;

  loading: boolean;
  setLoading: (loading: boolean) => void;

  jsonData: ComicBook[];
  setJsonData: Dispatch<SetStateAction<ComicBook[]>>;

  columns: ColumnConfig[];
  setColumns: Dispatch<SetStateAction<ColumnConfig[]>>;

  // Viewport-specific columns
  mobileColumns: ColumnConfig[];
  setMobileColumns: Dispatch<SetStateAction<ColumnConfig[]>>;
  desktopColumns: ColumnConfig[];
  setDesktopColumns: Dispatch<SetStateAction<ColumnConfig[]>>;
  isMobileView: boolean;

  filters: Record<ColumnKey, string>;
  setFilters: Dispatch<SetStateAction<Record<ColumnKey, string>>>;

  useOrFiltering: boolean;
  setUseOrFiltering: (value: boolean) => void;

  isConfigOpen: boolean;
  setIsConfigOpen: (value: boolean) => void;

  fileName: string;
  setFileName: (value: string) => void;

  // --- NEW: sorting configuration per table ---
  tableSortConfig: Record<string, SortConfig>; // keyed by table ID
  setTableSortConfig: Dispatch<SetStateAction<Record<string, SortConfig>>>;

  // Viewport-specific sort configs
  mobileTableSortConfig: Record<string, SortConfig>;
  setMobileTableSortConfig: Dispatch<SetStateAction<Record<string, SortConfig>>>;
  desktopTableSortConfig: Record<string, SortConfig>;
  setDesktopTableSortConfig: Dispatch<SetStateAction<Record<string, SortConfig>>>;

  // --- NEW: selected rows for batch editing ---
  selectedKeys: Set<string>;
  setSelectedKeys: Dispatch<SetStateAction<Set<string>>>;

  // Batch edit handler - set by TableReport, called by ReportConfigWrapper
  handleBatchEdit: (() => void) | null;
  setHandleBatchEdit: (handler: (() => void) | null) => void;

  // Application settings
  settings: AppSettings;
  setSettings: Dispatch<SetStateAction<AppSettings>>;
};

// Context declaration
export const AppContext = createContext<AppState | undefined>(undefined);
