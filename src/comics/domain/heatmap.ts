import type { ComicBook } from "../../interfaces/ComicBook";
import type { AppSettings } from "../../interfaces/Settings";
import { isMonthNumber, MONTHS } from "./months";

/** Any darker, and a month with one comic looks empty on a dark background. */
const DIMMEST_GLOW = 35;

/** How many comics came out in each month of each year. */
export type HeatmapData = Map<number, Map<number, number>>;

export interface BusiestMonth {
  readonly month: string;
  readonly count: number;
}

export interface BusiestYear {
  readonly year: number;
  readonly count: number;
}

export function calculateHeatmapData(comics: readonly ComicBook[]): HeatmapData {
  const heatmap: HeatmapData = new Map();
  comics
    .map((comic) => ({ year: Number(comic.year), month: Number(comic.month) }))
    .filter(({ year, month }) => year > 0 && isMonthNumber(month))
    .forEach(({ year, month }) => {
      const months = heatmap.get(year) ?? new Map<number, number>();
      heatmap.set(year, months.set(month, (months.get(month) ?? 0) + 1));
    });
  return heatmap;
}

/** Every year from the first to the last with a comic, including the empty ones between. */
export function yearsCovered(heatmap: HeatmapData): number[] {
  if (heatmap.size === 0) return [];
  const years = [...heatmap.keys()];
  const first = Math.min(...years);
  return Array.from({ length: Math.max(...years) - first + 1 }, (_, index) => first + index);
}

export function getMaxCount(heatmap: HeatmapData): number {
  return Math.max(0, ...[...heatmap.values()].flatMap((months) => [...months.values()]));
}

export function getBusiestMonth(heatmap: HeatmapData): BusiestMonth | undefined {
  return busiest(
    [...heatmap].flatMap(([year, months]) =>
      [...months].map(([month, count]) => ({ month: `${MONTHS[month - 1]} ${year}`, count }))
    )
  );
}

export function getBusiestYear(heatmap: HeatmapData): BusiestYear | undefined {
  return busiest([...heatmap].map(([year, months]) => ({ year, count: sum([...months.values()]) })));
}

/** From light to dark as the count nears the busiest month's. */
export function heatColor(intensity: number, settings: AppSettings): string {
  return heatShade(heatLightness(intensity, settings), settings);
}

export function heatLightness(intensity: number, settings: AppSettings): number {
  const { heatmapColorLightnessMin: darkest, heatmapColorLightnessMax: lightest } = settings;
  return lightest - intensity * (lightest - darkest);
}

/** The reverse for dark backgrounds, where the busiest month should glow and the quietest still be visible. */
export function glowLightness(intensity: number, settings: AppSettings): number {
  const dimmest = Math.max(settings.heatmapColorLightnessMin, DIMMEST_GLOW);
  const brightest = Math.max(settings.heatmapColorLightnessMax, dimmest);
  return dimmest + intensity * (brightest - dimmest);
}

export function heatShade(lightness: number, settings: AppSettings): string {
  return `hsl(${settings.heatmapColorHue}, ${settings.heatmapColorSaturation}, ${lightness}%)`;
}

/** The first of the largest, or nothing when there are none. */
function busiest<T extends { count: number }>(entries: readonly T[]): T | undefined {
  return [...entries].sort((a, b) => b.count - a.count).at(0);
}

function sum(numbers: readonly number[]): number {
  return numbers.reduce((total, number) => total + number, 0);
}
