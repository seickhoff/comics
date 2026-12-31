import { naturalName } from "./personName";

export const CREATOR_ROLE = {
  writer: "WRITER",
  /** Credited as an artist, but nobody has looked up for what. It does not mean penciler. */
  artist: "ARTIST",
  penciler: "PENCILER",
  inker: "INKER",
  colorist: "COLORIST",
  letterer: "LETTERER",
  coverArtist: "COVER_ARTIST",
  editor: "EDITOR",
  other: "OTHER",
} as const;
export type CreatorRole = (typeof CREATOR_ROLE)[keyof typeof CREATOR_ROLE];

/** One thing one person did on a comic. Someone who did two things has two credits. */
export interface Credit {
  readonly name: string;
  readonly role: CreatorRole;
}

interface CreditSection {
  readonly title: string;
  /** What someone is credited with until a more specific role is chosen. */
  readonly general: CreatorRole;
  readonly specific: readonly CreatorRole[];
}

/** The credits as they are entered, listed and ranked. Every role belongs to exactly one section. */
export const CREDIT_SECTIONS = {
  writer: { title: "Writers", general: CREATOR_ROLE.writer, specific: [] },
  artist: {
    title: "Artists",
    general: CREATOR_ROLE.artist,
    specific: [CREATOR_ROLE.penciler, CREATOR_ROLE.inker],
  },
  coverArtist: { title: "Cover artists", general: CREATOR_ROLE.coverArtist, specific: [] },
  otherCredit: {
    title: "Other credits",
    general: CREATOR_ROLE.other,
    specific: [CREATOR_ROLE.colorist, CREATOR_ROLE.letterer, CREATOR_ROLE.editor],
  },
} as const satisfies Record<string, CreditSection>;
export type CreditSectionKey = keyof typeof CREDIT_SECTIONS;
export const CREDIT_SECTION_KEYS = Object.keys(CREDIT_SECTIONS) as CreditSectionKey[];

/** What someone did, for the roles that a section tells apart. */
export const ROLE_LABELS: Readonly<Partial<Record<CreatorRole, string>>> = {
  [CREATOR_ROLE.penciler]: "Pencils",
  [CREATOR_ROLE.inker]: "Inks",
  [CREATOR_ROLE.colorist]: "Colors",
  [CREATOR_ROLE.letterer]: "Letters",
  [CREATOR_ROLE.editor]: "Editor",
};

export type Credits = readonly Credit[];

export function isCreditSection(key: string): key is CreditSectionKey {
  return key in CREDIT_SECTIONS;
}

export function creditsIn(credits: Credits, section: CreditSectionKey): Credit[] {
  return credits.filter(({ role }) => rolesOf(section).includes(role));
}

/** Everyone in a section once, however many things they did. */
export function namesIn(credits: Credits, section: CreditSectionKey): string[] {
  return [...new Set(creditsIn(credits, section).map(({ name }) => name))];
}

/** "Mike Esposito (inks)". Someone with only the section's general role is just named. */
export function describeCredits(credits: Credits, section: CreditSectionKey): string[] {
  const inSection = creditsIn(credits, section);
  return namesIn(inSection, section).map((name) => {
    const did = inSection.filter((credit) => credit.name === name).map(({ role }) => ROLE_LABELS[role]);
    const known = did.filter(Boolean).join(", ").toLowerCase();
    return known ? `${name} (${known})` : name;
  });
}

export function replaceSection(credits: Credits, replacement: { section: CreditSectionKey; with: Credits }): Credit[] {
  const others = credits.filter(({ role }) => !rolesOf(replacement.section).includes(role));
  return uniqueCredits([...others, ...replacement.with]);
}

/** Lists exactly these people in a section. Those already there keep their roles. */
export function nameCreators(credits: Credits, { section, names }: { section: CreditSectionKey; names: string[] }) {
  const existing = creditsIn(credits, section);
  const creditsFor = (name: string): Credits => {
    const kept = existing.filter((credit) => credit.name === name);
    return kept.length > 0 ? kept : [{ name, role: CREDIT_SECTIONS[section].general }];
  };
  return replaceSection(credits, { section, with: names.flatMap(creditsFor) });
}

/** Gives someone a specific role, or takes it away. With none left they go back to the general one. */
export function toggleRole(credits: Credits, { name, role }: Credit): Credit[] {
  const section = sectionOf(role);
  const { general, specific } = CREDIT_SECTIONS[section] as CreditSection;
  const has = (candidate: CreatorRole) => hasCredit(credits, { name, role: candidate });
  const roles = specific.filter((candidate) => (candidate === role ? !has(candidate) : has(candidate)));
  const theirs = (roles.length > 0 ? roles : [general]).map((each) => ({ name, role: each }));
  const updated = namesIn(credits, section).flatMap((other) =>
    other === name ? theirs : creditsIn(credits, section).filter((credit) => credit.name === other)
  );
  return replaceSection(credits, { section, with: updated });
}

export function hasCredit(credits: Credits, { name, role }: Credit): boolean {
  return credits.some((credit) => credit.name === name && credit.role === role);
}

export function uniqueCredits(credits: Credits): Credit[] {
  return [...new Map(credits.map((credit) => [creditKey(credit), credit])).values()];
}

export function naturalCredits(credits: Credits): Credit[] {
  return uniqueCredits(credits.map(({ name, role }) => ({ name: naturalName(name), role })));
}

/** Tells whether two lists credit the same people with the same things, in any order. */
export function isSameCredits(some: Credits, others: Credits): boolean {
  const keysOf = (credits: Credits) => credits.map(creditKey).sort().join();
  return keysOf(some) === keysOf(others);
}

function rolesOf(section: CreditSectionKey): readonly CreatorRole[] {
  const { general, specific } = CREDIT_SECTIONS[section];
  return [general, ...specific];
}

function sectionOf(role: CreatorRole): CreditSectionKey {
  return CREDIT_SECTION_KEYS.find((section) => rolesOf(section).includes(role)) ?? "otherCredit";
}

function creditKey({ name, role }: Credit): string {
  return JSON.stringify([name, role]);
}
