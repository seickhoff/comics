import { useAppContext } from "../../hooks/useAppContext";
import { useServices } from "../../shared/adapters/services";
import { exportJson, withTimestamp } from "../domain/exportFile";

/** The collection as a file, for backups. */
export function useCollectionExport() {
  const { fileSharer } = useServices();
  const { jsonData, ...context } = useAppContext();
  const name = context.fileName || context.settings.defaultFilename;
  const toJson = () => exportJson({ ...exportedSettings(context), comics: jsonData }, new Date());

  return {
    toJson,
    download: () => fileSharer.download({ name, text: toJson() }),
    share: () => fileSharer.shareFile({ name, text: toJson() }),
    copy: () => fileSharer.copy(toJson()),
    addTimestamp: () => context.setFileName(withTimestamp(name, new Date())),
  };
}

function exportedSettings(context: Omit<ReturnType<typeof useAppContext>, "jsonData">) {
  const { columns, mobileColumns, desktopColumns, filters, useOrFiltering, settings } = context;
  const { tableSortConfig, mobileTableSortConfig, desktopTableSortConfig } = context;
  return {
    columns,
    mobileColumns,
    desktopColumns,
    filters,
    useOrFiltering,
    tableSortConfig,
    mobileTableSortConfig,
    desktopTableSortConfig,
    settings,
  };
}
