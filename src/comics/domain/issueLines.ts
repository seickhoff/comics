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
  /** One of several copies of its issue, so it keeps a line to itself. */
  readonly isOneOfSeveral: boolean;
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

/** A series' main run, then its annuals and other types, with neighbors of the same value joined. */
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
  const marked = markCopies(withoutRepeats(comics));
  const numbered = marked.filter(isNumbered).sort(byNumberThenDate);
  const others = marked.filter((copy) => !isNumbered(copy)).sort((a, b) => a.comic.issue.localeCompare(b.comic.issue));
  return [...joinRuns(findRuns(numbered)), ...others.map((copy) => pricedRun({ first: copy, last: copy }))];
}

function withoutRepeats(comics: readonly ComicBook[]): ComicBook[] {
  const repeats = groupBy(comics, (comic) =>
    JSON.stringify([comic.issue, comic.value, comic.condition, shortVersionLabel(comic), shortDate(comic)])
  );
  return repeats.map(([, [first]]) => first);
}

/** Copies of one issue are marked with whatever differs between them. */
function markCopies(comics: readonly ComicBook[]): MarkedComic[] {
  return groupBy(comics, ({ issue }) => issue).flatMap(([, copies]) => {
    const isOneOfSeveral = copies.length > 1;
    const date = differs(copies, shortDate) ? datedMark : noMark;
    const condition = differs(copies, conditionOf) ? conditionOf : noMark;
    return copies.map((comic) => {
      const mark = [shortVersionLabel(comic), date(comic), condition(comic)].filter(Boolean).join(" ");
      return { comic, mark, isOneOfSeveral };
    });
  });
}

function differs(copies: readonly ComicBook[], textOf: (comic: ComicBook) => string): boolean {
  return new Set(copies.map(textOf)).size > 1;
}

function datedMark(comic: ComicBook): string {
  const date = shortDate(comic);
  return date && `(${date})`;
}

function conditionOf({ condition = "" }: ComicBook): string {
  return condition;
}

function noMark(): string {
  return "";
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

function canShareLine(a: MarkedComic, b: MarkedComic): boolean {
  if (a.isOneOfSeveral || b.isOneOfSeveral) return false;
  return a.mark === b.mark && a.comic.value === b.comic.value;
}

function joinRuns(runs: readonly Run[]): PricedRuns[] {
  return runs.map(pricedRun).reduce<PricedRuns[]>((joined, next) => {
    const line = joined.at(LAST);
    if (!line || !canShareLine(line.sample, next.sample)) return [...joined, next];
    return [...joined.slice(0, LAST), { ...line, labels: [...line.labels, ...next.labels] }];
  }, []);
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
