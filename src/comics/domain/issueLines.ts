import type { ComicBook } from "../../interfaces/ComicBook";
import { shortDate } from "./comicFormat";
import { isVariant, shortVersionLabel } from "./version";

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

/** Runs that share a line; any one of their comics speaks for the rest. */
interface PricedRuns {
  readonly labels: readonly string[];
  readonly sample: MarkedComic;
}

const LAST = -1;
const NO_NUMBER = "No Number";

/** A series' main run, then its annuals and other types, with neighbors of the same value and condition joined. */
export function issueLines(issues: readonly ComicBook[]): IssueLine[] {
  return byType(issues).flatMap(([type, comics]) =>
    pricedLines(comics).map(({ labels, sample }) => ({
      label: [type, labels.join(", "), sample.mark].filter(Boolean).join(" "),
      value: sample.comic.value,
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
  return [
    ...explainSplits(joinRuns(findRuns(numbered))),
    ...others.map((copy) => pricedRun({ first: copy, last: copy })),
  ];
}

function withoutRepeats(comics: readonly ComicBook[]): ComicBook[] {
  const repeats = groupBy(comics, (comic) =>
    JSON.stringify([comic.issue, comic.value, comic.condition, shortVersionLabel(comic), shortDate(comic)])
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
  return isNext && canShareLine(previous, next);
}

/** Variants are issues in their own right, so they never share a line. */
function canShareLine(a: MarkedComic, b: MarkedComic): boolean {
  if (isVariant(a.comic) || isVariant(b.comic)) return false;
  return a.mark === b.mark && a.comic.value === b.comic.value && a.comic.condition === b.comic.condition;
}

function joinRuns(runs: readonly Run[]): PricedRuns[] {
  return runs.map(pricedRun).reduce<PricedRuns[]>((joined, next) => {
    const line = joined.at(LAST);
    if (!line || !canShareLine(line.sample, next.sample)) return [...joined, next];
    return [...joined.slice(0, LAST), { ...line, labels: [...line.labels, ...next.labels] }];
  }, []);
}

/** Neighboring lines that differ only in condition say which condition they are. */
function explainSplits(lines: readonly PricedRuns[]): PricedRuns[] {
  return lines.map((line, index) => {
    const neighbors = [lines[index - 1], lines[index + 1]].filter(Boolean);
    const isSplit = neighbors.some(({ sample }) => differOnlyInCondition(sample, line.sample));
    return isSplit ? { ...line, sample: withCondition(line.sample) } : line;
  });
}

function differOnlyInCondition(a: MarkedComic, b: MarkedComic): boolean {
  return a.mark === b.mark && a.comic.value === b.comic.value && a.comic.condition !== b.comic.condition;
}

function withCondition({ comic, mark }: MarkedComic): MarkedComic {
  return { comic, mark: [mark, comic.condition].filter(Boolean).join(" ") };
}

function pricedRun({ first, last }: Run): PricedRuns {
  const isSingle = first.comic.issue === last.comic.issue;
  const label = isSingle ? issueText(first.comic) : `${issueText(first.comic)}-${issueText(last.comic)}`;
  return { labels: [label], sample: first };
}

/** An unnumbered annual is simply "Annual". */
function issueText(comic: ComicBook): string {
  return comic.issue.trim() || (typeOf(comic) ? "" : NO_NUMBER);
}
