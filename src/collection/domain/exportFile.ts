import type { ExportFormat } from "../../interfaces/ExportFormat";
import { APP_CONFIG } from "../../config/constants";
import { normalizeComicBook } from "../../utils/normalizeComicBook";

const INDENT_SPACES = 2;
const TIME_PART_DIGITS = 2;
const DEFAULT_EXTENSION = ".json";
const NAME_AND_EXTENSION = /^(.*?)(\.[^.]*)?$/;
const TIMESTAMP_SUFFIX = /-\d{4}(-\d{2}){5}$/;

export type ExportContent = Omit<ExportFormat, "appName" | "version" | "exportDate">;

/** The collection as JSON, with everything needed to restore it. */
export function exportJson(content: ExportContent, exportedAt: Date): string {
  const file: ExportFormat = {
    appName: APP_CONFIG.EXPORT.GENERATOR,
    version: APP_CONFIG.EXPORT.FORMAT_VERSION,
    exportDate: exportedAt.toISOString(),
    ...content,
    comics: content.comics.map(normalizeComicBook),
  };
  return JSON.stringify(file, undefined, INDENT_SPACES);
}

/** "comics.json" becomes "comics-2026-01-31-09-05-00.json", replacing a timestamp that is already there. */
export function withTimestamp(fileName: string, now: Date): string {
  const [, name = "", extension = DEFAULT_EXTENSION] = NAME_AND_EXTENSION.exec(fileName) ?? [];
  return `${name.replace(TIMESTAMP_SUFFIX, "")}-${timestampOf(now)}${extension}`;
}

function timestampOf(now: Date): string {
  const parts = [now.getMonth() + 1, now.getDate(), now.getHours(), now.getMinutes(), now.getSeconds()];
  return [now.getFullYear(), ...parts.map((part) => String(part).padStart(TIME_PART_DIGITS, "0"))].join("-");
}
