import { AppSettings } from "../interfaces/Settings";
import { APP_CONFIG, HEATMAP_CONFIG, OVERSTREET_CONFIG, SUMMARY_CONFIG } from "./constants";

export const getDefaultSettings = (): AppSettings => ({
  defaultFilename: APP_CONFIG.DEFAULT_FILENAME,
  defaultQuantity: APP_CONFIG.DEFAULTS.QUANTITY,
  defaultCondition: APP_CONFIG.DEFAULTS.CONDITION,
  defaultVolume: APP_CONFIG.DEFAULTS.VOLUME,
  toastDuration: APP_CONFIG.UI.TOAST_DURATION,
  maxTitleLength: APP_CONFIG.UI.MAX_TITLE_LENGTH,
  maxCommentLength: APP_CONFIG.UI.MAX_COMMENT_LENGTH,
  minYear: APP_CONFIG.VALIDATION.MIN_YEAR,
  maxYear: new Date().getFullYear() + APP_CONFIG.VALIDATION.MAX_YEARS_AHEAD,
  minIssue: APP_CONFIG.VALIDATION.MIN_ISSUE,
  overstreetMaxCharsDesktop: OVERSTREET_CONFIG.MAX_CHARS_DESKTOP,
  overstreetMaxCharsMobile: OVERSTREET_CONFIG.MAX_CHARS_MOBILE,
  overstreetLinesPerPage: OVERSTREET_CONFIG.LINES_PER_PAGE,
  summaryMaxListHeight: SUMMARY_CONFIG.MAX_LIST_HEIGHT,
  heatmapColorHue: HEATMAP_CONFIG.COLORS.HUE,
  heatmapColorSaturation: HEATMAP_CONFIG.COLORS.SATURATION,
  heatmapColorLightnessMin: HEATMAP_CONFIG.COLORS.LIGHTNESS_MIN,
  heatmapColorLightnessMax: HEATMAP_CONFIG.COLORS.LIGHTNESS_MAX,
  heatmapCellSize: HEATMAP_CONFIG.DESKTOP.CELL_SIZE_PIXELS,
});
