import type { ComicBook, GradeCode } from "./ComicBook";

export const SORT_DIRECTION = { ascending: "asc", descending: "desc" } as const;

export type SortDirection = (typeof SORT_DIRECTION)[keyof typeof SORT_DIRECTION];

/** The sorting of one table: the first entry counts first. */
export type SortConfig = {
  key: keyof ComicBook;
  direction: SortDirection;
}[];

/** What a member can change on the Settings page. */
export type AppSettings = {
  defaultFilename: string;
  defaultQuantity: number;
  defaultCondition: GradeCode;
  defaultVolume: string;
  toastDuration: number;
  maxTitleLength: number;
  maxCommentLength: number;
  minYear: number;
  maxYear: number;
  minIssue: number;
  overstreetMaxCharsDesktop: number;
  overstreetMaxCharsMobile: number;
  overstreetLinesPerPage: number;
  summaryMaxListHeight: string;
  heatmapColorHue: number;
  heatmapColorSaturation: string;
  heatmapColorLightnessMin: number;
  heatmapColorLightnessMax: number;
  heatmapCellSize: number;
};
