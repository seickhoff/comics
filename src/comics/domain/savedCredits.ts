import { CREATOR_ROLE, uniqueCredits, type CreatorRole, type Credit } from "./credits";

/** How a comic's creators may have been saved: today's list, or the separate writers and artists from before it. */
export interface SavedCredits {
  readonly creators?: unknown;
  readonly writer?: unknown;
  readonly artist?: unknown;
}

const ROLES: readonly unknown[] = Object.values(CREATOR_ROLE);

/** The old artists did not say who penciled or inked, so they stay plain artists. */
export function readCredits({ creators, writer, artist }: SavedCredits): Credit[] {
  const credits = Array.isArray(creators)
    ? creators.map(readCredit)
    : [...creditAll(writer, CREATOR_ROLE.writer), ...creditAll(artist, CREATOR_ROLE.artist)];
  return uniqueCredits(credits.filter(({ name }) => name.trim()));
}

function readCredit(saved: Partial<Record<keyof Credit, unknown>> | undefined): Credit {
  const role = ROLES.includes(saved?.role) ? (saved?.role as CreatorRole) : CREATOR_ROLE.other;
  return { name: String(saved?.name ?? ""), role };
}

function creditAll(names: unknown, role: CreatorRole): Credit[] {
  return Array.isArray(names) ? names.map((name) => ({ name: String(name), role })) : [];
}
