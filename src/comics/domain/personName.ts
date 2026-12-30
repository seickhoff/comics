const COMMA = ",";
const SPACES = /\s+/;
const SUFFIX = /^(jr|sr|ii|iii|iv)\.?$/i;
/** Words that begin a surname, as in "Trevor Von Eeden" and "Sam De La Rosa". */
const SURNAME_PARTICLE = /^(da|de|del|della|den|der|di|du|la|le|van|von)$/i;

/** A name as it is said: "Colan, Gene" becomes "Gene Colan". */
export function naturalName(name: string): string {
  const parts = name.split(COMMA).map(tidy).filter(Boolean);
  const suffixes = parts.filter(isSuffix);
  const [last = "", first = "", ...others] = parts.filter((part) => !isSuffix(part));
  const isOnePerson = others.length === 0;
  return isOnePerson ? [first, last, ...suffixes].filter(Boolean).join(" ") : tidy(name);
}

/** Each person once, by their natural name. */
export function naturalNames(names: readonly string[]): string[] {
  return [...new Set(names.map(naturalName).filter(Boolean))];
}

/** A name as it is filed: "John Romita Jr." becomes "Romita, John, Jr.". */
export function sortName(name: string): string {
  const words = naturalName(name).split(SPACES);
  const suffixes = words.slice(1).filter(isSuffix);
  const names = words.slice(0, words.length - suffixes.length);
  const surnameStart = findSurnameStart(names);
  const surname = names.slice(surnameStart).join(" ");
  return [surname, names.slice(0, surnameStart).join(" "), ...suffixes].filter(Boolean).join(`${COMMA} `);
}

export function compareNames(a: string, b: string): number {
  return sortName(a).localeCompare(sortName(b), undefined, { numeric: true });
}

function findSurnameStart(names: readonly string[]): number {
  const lastIndex = names.length - 1;
  const firstParticle = names.findIndex((_, index) => index > 0 && names.slice(index, lastIndex).every(isParticle));
  return Math.max(firstParticle, 0);
}

function isSuffix(word: string): boolean {
  return SUFFIX.test(word);
}

function isParticle(word: string): boolean {
  return SURNAME_PARTICLE.test(word);
}

function tidy(text: string): string {
  return text.trim().split(SPACES).join(" ");
}
