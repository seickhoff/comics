import type { AppSettings } from "../../interfaces/Settings";

type KeyOf<T> = { [K in keyof AppSettings]: AppSettings[K] extends T ? K : never }[keyof AppSettings];

/** A setting that is typed in as text. */
export interface SettingField {
  readonly key: keyof AppSettings;
  readonly label: string;
  readonly inputMode?: "numeric";
  accepts(text: string): boolean;
  read(text: string): Partial<AppSettings>;
}

interface Range {
  readonly min?: number;
  readonly max?: number;
}

const SHORTEST_LINE = 10;
const HUE: Range = { min: 0, max: 360 };
const PERCENTAGE: Range = { min: 0, max: 100 };
const PERCENTAGE_TEXT = /^\s*(\d{1,2}|100)%\s*$/;
const ANY_TEXT = /\S/;

export const DEFAULT_FIELDS: readonly SettingField[] = [
  textField({ key: "defaultFilename", label: "File name" }),
  textField({ key: "defaultVolume", label: "Volume" }),
  numberField({ key: "defaultQuantity", label: "Quantity" }, { min: 1 }),
];

export const LIMIT_FIELDS: readonly SettingField[] = [
  numberField({ key: "minYear", label: "Earliest year" }),
  numberField({ key: "maxYear", label: "Latest year" }),
  numberField({ key: "minIssue", label: "Lowest issue" }),
  numberField({ key: "maxTitleLength", label: "Title length" }, { min: SHORTEST_LINE }),
  numberField({ key: "maxCommentLength", label: "Comment length" }, { min: SHORTEST_LINE }),
];

export const REPORT_FIELDS: readonly SettingField[] = [
  numberField({ key: "overstreetMaxCharsMobile", label: "Characters per line" }, { min: SHORTEST_LINE }),
];

export const HEATMAP_FIELDS: readonly SettingField[] = [
  numberField({ key: "heatmapColorHue", label: "Hue (0–360)" }, HUE),
  numberField({ key: "heatmapColorLightnessMin", label: "Darkest (0–100)" }, PERCENTAGE),
  numberField({ key: "heatmapColorLightnessMax", label: "Lightest (0–100)" }, PERCENTAGE),
  textField({ key: "heatmapColorSaturation", label: "Saturation" }, PERCENTAGE_TEXT),
];

function numberField(
  field: { key: KeyOf<number>; label: string },
  { min = 0, max = Infinity }: Range = {}
): SettingField {
  return {
    ...field,
    inputMode: "numeric",
    accepts(text) {
      const number = Number(text);
      return text.trim().length > 0 && Number.isInteger(number) && number >= min && number <= max;
    },
    read: (text) => ({ [field.key]: Number(text) }),
  };
}

function textField(field: { key: KeyOf<string>; label: string }, pattern = ANY_TEXT): SettingField {
  return {
    ...field,
    accepts: (text) => pattern.test(text),
    read: (text) => ({ [field.key]: text.trim() }),
  };
}
