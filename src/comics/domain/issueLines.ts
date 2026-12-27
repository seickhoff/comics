import type { ComicBook } from "../../interfaces/ComicBook";
import { shortVersionLabel } from "./version";

/** One priced line of the Overstreet report: "1-3, 5" and what each is worth. */
export interface IssueLine {
  readonly label: string;
  readonly value: string;
}

interface Run {
  readonly first: ComicBook;
  readonly last: ComicBook;
}

/** Comics that share a line because they share a value and a version. */
interface PricedRuns {
  readonly labels: readonly string[];
  readonly value: string;
  readonly version: string;
}

const LAST = -1;
const NO_NUMBER = "No Number";

/** A series' issues, with neighbors of the same value and version joined together. */
export function issueLines(issues: readonly ComicBook[]): IssueLine[] {
  const distinct = withoutRepeats(issues);
  const numbered = distinct.filter(isNumbered).sort((a, b) => Number(a.issue) - Number(b.issue));
  const others = distinct.filter((comic) => !isNumbered(comic)).sort((a, b) => a.issue.localeCompare(b.issue));
  const lines = [...joinRuns(findRuns(numbered)), ...others.map((comic) => pricedRun({ first: comic, last: comic }))];
  return lines.map(({ labels, value, version }) => ({
    label: [labels.join(", "), version].filter(Boolean).join(" "),
    value,
  }));
}

function withoutRepeats(comics: readonly ComicBook[]): ComicBook[] {
  const seen = new Map<string, ComicBook>();
  comics.forEach((comic) => {
    const key = JSON.stringify([comic.issue, comic.value, shortVersionLabel(comic)]);
    if (!seen.has(key)) seen.set(key, comic);
  });
  return [...seen.values()];
}

function isNumbered({ issue }: ComicBook): boolean {
  return Number.isFinite(Number(issue));
}

function findRuns(comics: readonly ComicBook[]): Run[] {
  return comics.reduce<Run[]>((runs, comic) => {
    const run = runs.at(LAST);
    if (!run || !continues(run.last, comic)) return [...runs, { first: comic, last: comic }];
    return [...runs.slice(0, LAST), { first: run.first, last: comic }];
  }, []);
}

function continues(previous: ComicBook, next: ComicBook): boolean {
  const isNext = Number(previous.issue) + 1 === Number(next.issue);
  return isNext && previous.value === next.value && shortVersionLabel(previous) === shortVersionLabel(next);
}

function joinRuns(runs: readonly Run[]): PricedRuns[] {
  return runs.map(pricedRun).reduce<PricedRuns[]>((joined, next) => {
    const line = joined.at(LAST);
    if (line?.value !== next.value || line.version !== next.version) return [...joined, next];
    return [...joined.slice(0, LAST), { ...line, labels: [...line.labels, ...next.labels] }];
  }, []);
}

function pricedRun({ first, last }: Run): PricedRuns {
  const isSingle = first.issue === last.issue;
  const label = isSingle ? issueText(first) : `${issueText(first)}-${issueText(last)}`;
  return { labels: [label], value: first.value, version: shortVersionLabel(first) };
}

function issueText({ issue }: ComicBook): string {
  return issue.trim() || NO_NUMBER;
}
