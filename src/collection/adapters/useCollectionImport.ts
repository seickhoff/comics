import { defaultColumns, defaultDesktopColumns, defaultMobileColumns } from "../../config/columnDefaults";
import { APP_CONFIG } from "../../config/constants";
import { useAppContext } from "../../hooks/useAppContext";
import { useServices } from "../../shared/adapters/services";
import { loadCollectionData } from "../../utils/collectionLoader";

export const IMPORT = { imported: "imported", declined: "declined", failed: "failed" } as const;

export type ImportOutcome =
  | { readonly result: typeof IMPORT.imported; readonly count: number }
  | { readonly result: typeof IMPORT.declined }
  | { readonly result: typeof IMPORT.failed; readonly message: string };

export interface ImportedFile {
  readonly name: string;
  readonly text: string;
}

const DECLINED: ImportOutcome = { result: IMPORT.declined };
const NOT_JSON = "Invalid JSON format. Please check your data and try again.";
const NOT_IMPORTED = "That collection could not be imported.";
const DEFAULT_COLUMNS = { defaultColumns, defaultMobileColumns, defaultDesktopColumns };

/** Replaces the member's collection, after asking when there is one to lose. */
export function useCollectionImport() {
  const { confirmation } = useServices();
  const context = useAppContext();
  const { jsonData, setJsonData, setFileName, setSelectedKeys } = context;
  const mayReplace = () => jsonData.length === 0 || confirmation.isGiven(replacementWarning(jsonData.length));

  const importFile = ({ name, text }: ImportedFile): ImportOutcome => {
    const parsed = parseJson(text);
    if (!parsed.isJson) return failed(NOT_JSON);
    if (!mayReplace()) return DECLINED;
    setSelectedKeys(new Set());
    const { success, count, error } = loadCollectionData(parsed.value, { ...context, ...DEFAULT_COLUMNS }, name);
    return success ? { result: IMPORT.imported, count } : failed(error ?? NOT_IMPORTED);
  };

  const startNew = () => {
    setSelectedKeys(new Set());
    setJsonData([]);
    setFileName(APP_CONFIG.DEFAULT_FILENAME);
  };

  return { importFile, mayReplace, startNew };
}

function replacementWarning(count: number): string {
  return (
    `This replaces the ${count} comics in your collection, on all your devices. ` +
    "Export a copy first if you might want them back."
  );
}

function parseJson(text: string): { isJson: true; value: unknown } | { isJson: false } {
  try {
    return { isJson: true, value: JSON.parse(text) };
  } catch {
    return { isJson: false };
  }
}

function failed(message: string): ImportOutcome {
  return { result: IMPORT.failed, message };
}
