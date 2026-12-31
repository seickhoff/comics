import { BATCH_MARKERS } from "../../config/constants";
import { CREDIT_SECTION_KEYS, creditsIn, isSameCredits, replaceSection, type Credit, type Credits } from "./credits";

/** What all of these comics share. A section that differs between them is left empty, which means "no change". */
export function sharedCredits([first = [], ...others]: readonly Credits[]): Credit[] {
  return CREDIT_SECTION_KEYS.flatMap((section) => {
    const credits = creditsIn(first, section);
    return others.every((other) => isSameCredits(creditsIn(other, section), credits)) ? credits : [];
  });
}

/** Applies a batch edit one section at a time, so changing the writers leaves the artists alone. */
export function applyBatchCredits(credits: Credits, edit: Credits): Credit[] {
  return CREDIT_SECTION_KEYS.reduce<Credit[]>(
    (updated, section) => {
      const changes = creditsIn(edit, section);
      if (changes.length === 0) return updated;
      return replaceSection(updated, { section, with: changes.some(isClearing) ? [] : changes });
    },
    [...credits]
  );
}

function isClearing({ name }: Credit): boolean {
  return name === BATCH_MARKERS.CLEAR_FIELD;
}
