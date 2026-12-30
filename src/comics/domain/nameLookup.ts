import { naturalName } from "./personName";

const ACCENTS = /\p{M}/gu;
const BETWEEN_WORDS = /[\s,]+/;

export interface LookupNames {
  /** Everyone already in the collection. */
  readonly known: readonly string[];
  /** Those already on this comic, who are not offered again. */
  readonly chosen: readonly string[];
}

export interface NameLookup {
  /** Known names containing what was typed, led by the one that is exactly it. */
  readonly matches: readonly string[];
  /** What was typed, as a natural name, when nobody has that name yet. */
  readonly newName?: string;
}

export function lookUpName({ known, chosen }: LookupNames, typed: string): NameLookup {
  const isExact = (name: string) => isSamePerson(name, typed);
  const available = known.filter((name) => !chosen.includes(name));
  const partial = available.filter((name) => matchesName(name, typed) && !isExact(name));
  const natural = naturalName(typed);
  const isNew = Boolean(natural) && ![...known, ...chosen].some(isExact);
  return { matches: [...available.filter(isExact), ...partial], newName: isNew ? natural : undefined };
}

/** Whether a name has every typed word somewhere in it, so "colan g" finds "Gene Colan". */
export function matchesName(name: string, typed: string): boolean {
  const text = simplify(name);
  return simplify(typed)
    .split(BETWEEN_WORDS)
    .every((word) => text.includes(word));
}

/** The name as the collection already spells it, or else what was typed as a natural name. */
export function knownSpelling(known: readonly string[], typed: string): string {
  return known.find((name) => isSamePerson(name, typed)) ?? naturalName(typed);
}

function isSamePerson(name: string, other: string): boolean {
  return simplify(naturalName(name)) === simplify(naturalName(other));
}

/** Lets "jose" find "José". */
function simplify(text: string): string {
  return text.normalize("NFD").replace(ACCENTS, "").toLowerCase();
}
