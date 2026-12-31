import { useMemo } from "react";
import { COMIC_TYPES } from "../comics/domain/comicTypes";
import { CREDIT_SECTION_KEYS, namesIn, type CreditSectionKey } from "../comics/domain/credits";
import { compareNames } from "../comics/domain/personName";
import { ComicBook } from "../interfaces/ComicBook";

/**
 * Extract unique values from comics for a given field
 * Used to populate datalist options in the form
 */
function getUniqueValues<T extends keyof ComicBook>(comics: ComicBook[], key: T): string[] {
  const values = comics.map((c) => String(c[key] ?? ""));
  const unique = Array.from(new Set(values.filter((v) => v.trim() !== "")));
  return unique.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

/** Who to suggest in each section of the credits: everyone already in it, by last name. */
function suggestCreators(comics: ComicBook[]): Record<CreditSectionKey, string[]> {
  const everyoneIn = (sections: CreditSectionKey[]) => {
    const names = comics.flatMap(({ creators = [] }) => sections.flatMap((section) => namesIn(creators, section)));
    return [...new Set(names)].sort(compareNames);
  };
  // Artists draw covers too, and anyone might have done something else.
  const artists = everyoneIn(["artist", "coverArtist"]);
  const everyone = everyoneIn(CREDIT_SECTION_KEYS);
  return { writer: everyoneIn(["writer"]), artist: artists, coverArtist: artists, otherCredit: everyone };
}

/**
 * Custom hook to generate all datalist options for the comic form
 */
export function useComicFormOptions(existingComics: ComicBook[]) {
  const titleOptions = useMemo(() => getUniqueValues(existingComics, "title"), [existingComics]);
  const publisherOptions = useMemo(() => getUniqueValues(existingComics, "publisher"), [existingComics]);
  const volumeOptions = useMemo(() => getUniqueValues(existingComics, "volume"), [existingComics]);
  const issueOptions = useMemo(() => getUniqueValues(existingComics, "issue"), [existingComics]);
  const valueOptions = useMemo(() => getUniqueValues(existingComics, "value"), [existingComics]);
  const monthOptions = useMemo(() => getUniqueValues(existingComics, "month"), [existingComics]);
  const yearOptions = useMemo(() => getUniqueValues(existingComics, "year"), [existingComics]);
  const typeOptions = useMemo(
    () => [...new Set([...COMIC_TYPES, ...getUniqueValues(existingComics, "type")])],
    [existingComics]
  );
  const creatorOptions = useMemo(() => suggestCreators(existingComics), [existingComics]);

  return {
    titleOptions,
    publisherOptions,
    volumeOptions,
    issueOptions,
    valueOptions,
    monthOptions,
    yearOptions,
    typeOptions,
    creatorOptions,
  };
}
