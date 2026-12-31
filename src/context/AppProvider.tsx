import { useCallback, useMemo, useState, ReactNode } from "react";
import { AppContext, AppSettings, SortConfig } from "./AppContext";
import { ColumnConfig, ColumnKey, ComicBook } from "../interfaces/ComicBook";
import { useIsMobile } from "../hooks/useIsMobile";
import { useCollectionSync } from "../collection/adapters/useCollectionSync";
import type { OpenedCollection } from "../collection/application/collectionOpening";
import { COLLECTION_FORMAT, type CollectionDocument } from "../collection/domain/collectionDocument";

interface AppProviderProps {
  opened: OpenedCollection;
  onSignedOut: () => void;
  children: ReactNode;
}

// AppProvider component that provides the global context, and keeps it saved to the member's account
export const AppProvider = ({ opened, onSignedOut, children }: AppProviderProps) => {
  const initial = opened.document;
  const isMobileView = useIsMobile();

  const [columns, setColumns] = useState<ColumnConfig[]>(initial.columns);
  const [mobileColumns, setMobileColumns] = useState<ColumnConfig[]>(initial.mobileColumns);
  const [desktopColumns, setDesktopColumns] = useState<ColumnConfig[]>(initial.desktopColumns);
  const [fileName, setFileName] = useState(initial.fileName);
  const [filters, setFilters] = useState<Record<ColumnKey, string>>({} as Record<ColumnKey, string>);
  const [isConfigOpen, setIsConfigOpen] = useState<boolean>(false);
  const [jsonData, setJsonData] = useState<ComicBook[]>(initial.comics);
  const [loading, setLoading] = useState<boolean>(false);
  const [useOrFiltering, setUseOrFiltering] = useState(initial.useOrFiltering);
  const [tableSortConfig, setTableSortConfig] = useState<Record<string, SortConfig>>(initial.tableSortConfig);
  const [mobileTableSortConfig, setMobileTableSortConfig] = useState(initial.mobileTableSortConfig);
  const [desktopTableSortConfig, setDesktopTableSortConfig] = useState(initial.desktopTableSortConfig);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const [handleBatchEdit, setHandleBatchEdit] = useState<(() => void) | null>(null);
  const [settings, setSettings] = useState<AppSettings>(initial.settings);

  // The keys stay in the same order as in restoreDocument, because the two are compared as JSON.
  const document = useMemo<CollectionDocument>(
    () => ({
      format: COLLECTION_FORMAT,
      fileName,
      columns,
      mobileColumns,
      desktopColumns,
      useOrFiltering,
      tableSortConfig,
      mobileTableSortConfig,
      desktopTableSortConfig,
      settings,
      comics: jsonData,
    }),
    [
      fileName,
      columns,
      mobileColumns,
      desktopColumns,
      useOrFiltering,
      tableSortConfig,
      mobileTableSortConfig,
      desktopTableSortConfig,
      settings,
      jsonData,
    ]
  );

  const show = useCallback((next: CollectionDocument) => {
    setFileName(next.fileName);
    setColumns(next.columns);
    setMobileColumns(next.mobileColumns);
    setDesktopColumns(next.desktopColumns);
    setUseOrFiltering(next.useOrFiltering);
    setTableSortConfig(next.tableSortConfig);
    setMobileTableSortConfig(next.mobileTableSortConfig);
    setDesktopTableSortConfig(next.desktopTableSortConfig);
    setSettings(next.settings);
    setJsonData(next.comics);
    setSelectedKeys(new Set());
  }, []);

  const { saveState, saveNow } = useCollectionSync({ opened, document, show, onSignedOut });

  return (
    <AppContext.Provider
      value={{
        columns,
        fileName,
        filters,
        isConfigOpen,
        jsonData,
        loading,
        setColumns,
        setFileName,
        setFilters,
        setIsConfigOpen,
        setJsonData,
        setLoading,
        setUseOrFiltering,
        useOrFiltering,
        tableSortConfig,
        setTableSortConfig,
        mobileTableSortConfig,
        setMobileTableSortConfig,
        desktopTableSortConfig,
        setDesktopTableSortConfig,
        selectedKeys,
        setSelectedKeys,
        handleBatchEdit,
        setHandleBatchEdit,
        settings,
        setSettings,
        mobileColumns,
        setMobileColumns,
        desktopColumns,
        setDesktopColumns,
        isMobileView,
        saveState,
        saveNow,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
