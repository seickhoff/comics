import type { ComicBook } from "../../interfaces/ComicBook";
import { shortDate } from "./comicFormat";
import { shortVersionLabel } from "./version";

/** One priced line of the Overstreet report: "1-3, 5" and what each is worth. */
export interface IssueLine {
  readonly label: string;
  readonly value: string;
}

/** A comic with whatever sets it apart from others of the same number. */
interface MarkedComic {
  readonly comic: ComicBook;
  readonly mark: string;
}

interface Run {
  readonly first: MarkedComic;
  readonly last: MarkedComic;
}

/** Issues that share a line because they share a value and a mark. */
interface PricedRuns {
  readonly labels: readonly string[];
  readonly value: string;
  readonly mark: string;
}

const LAST = -1;
const NO_NUMBER = "No Number";

/** A series' main run, then its annuals and other types, with neighbors of the same value joined together. */
export function issueLines(issues: readonly ComicBook[]): IssueLine[] {
  return byType(issues).flatMap(([type, comics]) =>
    pricedLines(comics).map(({ labels, value, mark }) => ({
      label: [type, labels.join(", "), mark].filter(Boolean).join(" "),
      value,
    }))
  );
}

/** The main run has no type, so it sorts first. */
function byType(comics: readonly ComicBook[]): [string, ComicBook[]][] {
  return groupBy(comics, typeOf).sort(([a], [b]) => a.localeCompare(b));
}

function typeOf({ type = "" }: ComicBook): string {
  return type.trim();
}

function groupBy(comics: readonly ComicBook[], keyOf: (comic: ComicBook) => string): [string, ComicBook[]][] {
  const groups = new Map<string, ComicBook[]>();
  comics.forEach((comic) => groups.set(keyOf(comic), [...(groups.get(keyOf(comic)) ?? []), comic]));
  return [...groups];
}

function pricedLines(comics: readonly ComicBook[]): PricedRuns[] {
  const marked = markLookalikes(withoutRepeats(comics));
  const numbered = marked.filter(isNumbered).sort(byNumberThenDate);
  const others = marked.filter((copy) => !isNumbered(copy)).sort((a, b) => a.comic.issue.localeCompare(b.comic.issue));
  return [...joinRuns(findRuns(numbered)), ...others.map((copy) => pricedRun({ first: copy, last: copy }))];
}

function withoutRepeats(comics: readonly ComicBook[]): ComicBook[] {
  const repeats = groupBy(comics, (comic) =>
    JSON.stringify([comic.issue, comic.value, shortVersionLabel(comic), shortDate(comic)])
  );
  return repeats.map(([, [first]]) => first);
}

/** Comics that would read the same also get their date, and their condition if dates aren't enough. */
function markLookalikes(comics: readonly ComicBook[]): MarkedComic[] {
  const lookalikes = groupBy(comics, (comic) => JSON.stringify([comic.issue, shortVersionLabel(comic)]));
  return lookalikes.flatMap(([, group]) => {
    const dateCount = new Set(group.map(shortDate)).size;
    const hasDates = dateCount > 1;
    const needsCondition = dateCount < group.length;
    return group.map((comic) => {
      const date = hasDates && shortDate(comic) && `(${shortDate(comic)})`;
      const condition = needsCondition && comic.condition;
      return { comic, mark: [shortVersionLabel(comic), date, condition].filter(Boolean).join(" ") };
    });
  });
}

function isNumbered({ comic }: MarkedComic): boolean {
  const isUnnumberedSpecial = !comic.issue.trim() && !!typeOf(comic);
  return !isUnnumberedSpecial && Number.isFinite(Number(comic.issue));
}

function byNumberThenDate({ comic: a }: MarkedComic, { comic: b }: MarkedComic): number {
  return Number(a.issue) - Number(b.issue) || Number(a.year) - Number(b.year) || monthOf(a) - monthOf(b);
}

function monthOf({ month }: ComicBook): number {
  return Number(month) || 0;
}

function findRuns(copies: readonly MarkedComic[]): Run[] {
  return copies.reduce<Run[]>((runs, copy) => {
    const run = runs.at(LAST);
    if (!run || !continues(run.last, copy)) return [...runs, { first: copy, last: copy }];
    return [...runs.slice(0, LAST), { first: run.first, last: copy }];
  }, []);
}

function continues(previous: MarkedComic, next: MarkedComic): boolean {
  const isNext = Number(previous.comic.issue) + 1 === Number(next.comic.issue);
  return isNext && previous.comic.value === next.comic.value && previous.mark === next.mark;
}

function joinRuns(runs: readonly Run[]): PricedRuns[] {
  return runs.map(pricedRun).reduce<PricedRuns[]>((joined, next) => {
    const line = joined.at(LAST);
    if (line?.value !== next.value || line.mark !== next.mark) return [...joined, next];
    return [...joined.slice(0, LAST), { ...line, labels: [...line.labels, ...next.labels] }];
  }, []);
}

function pricedRun({ first, last }: Run): PricedRuns {
  const isSingle = first.comic.issue === last.comic.issue;
  const label = isSingle ? issueText(first.comic) : `${issueText(first.comic)}-${issueText(last.comic)}`;
  return { labels: [label], value: first.comic.value, mark: first.mark };
}

/** An unnumbered annual is simply "Annual". */
function issueText(comic: ComicBook): string {
  return comic.issue.trim() || (typeOf(comic) ? "" : NO_NUMBER);
}
