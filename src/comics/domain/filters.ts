import type { ColumnKey } from "../../interfaces/ComicBook";

/** A pattern for each field that is being filtered. */
export type Filters = Record<ColumnKey, string>;

export const NO_FILTERS = {} as Filters;

const DECADE_FILTER = /^\^(\d{3})\\d\$$/;
const EXACT_FILTER = /^\^(.*)\$$/;
const PATTERN_CHARACTERS = /[.*+?^${}()|[\]\\]/g;
const ESCAPED_CHARACTER = /\\(.)/g;
const DECADE_DIGITS = 3;

export function activeFilterKeys(filters: Filters): ColumnKey[] {
  return (Object.keys(filters) as ColumnKey[]).filter((key) => filters[key]?.trim());
}

/** Filters matching the whole of each value given; empty ones are left out. */
export function exactFilters(values: Partial<Record<ColumnKey, string>>): Filters {
  const given = Object.entries(values).filter(([, value]) => value);
  return Object.fromEntries(given.map(([key, value]) => [key, exactly(value)])) as Filters;
}

/** "1990s" matches 1990 to 1999. */
export function decadeFilter(decade: string): Filters {
  return { ...NO_FILTERS, year: `^${decade.slice(0, DECADE_DIGITS)}\\d$` };
}

/** A filter pattern in plain words: "^Spider\-Man$" reads "Spider-Man". */
export function describeFilter(pattern: string): string {
  const decade = DECADE_FILTER.exec(pattern);
  if (decade) return `${decade[1]}0s`;
  const exact = EXACT_FILTER.exec(pattern);
  return exact ? exact[1].replace(ESCAPED_CHARACTER, "$1") : pattern;
}

function exactly(value: string): string {
  return `^${value.replace(PATTERN_CHARACTERS, "\\$&")}$`;
}
