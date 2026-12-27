import type { SyncListener } from "../../src/collection/application/collectionSync";
import type {
  CollectionEdit,
  CollectionServer,
  DraftStore,
  StoredCollection,
} from "../../src/collection/application/ports";
import { restoreDocument, type CollectionDocument } from "../../src/collection/domain/collectionDocument";
import type { ComicBook } from "../../src/interfaces/ComicBook";
import type { Timer } from "../../src/shared/application/ports";
import { FAILURE, ServerFailure, type FailureKind } from "../../src/shared/domain/serverFailure";

export function comic(fields: Partial<ComicBook> = {}): ComicBook {
  const title = fields.title ?? "Hulk";
  const blank = { publisher: "Marvel", volume: "1", issue: "1", year: "1962", quantity: 1, value: "", condition: "NM" };
  return { uuid: `${title}-${fields.issue ?? "1"}`, title, ...blank, ...fields };
}

export function documentWith(...titles: string[]): CollectionDocument {
  return restoreDocument({ comics: titles.map((title) => comic({ title })) });
}

export const titlesIn = (document?: { comics?: ComicBook[] }) => document?.comics?.map(({ title }) => title);

/** Holds one collection the way the real server does, and fails on request. */
export class FakeServer implements CollectionServer {
  stored: StoredCollection = { revision: 0 };
  nextFailures: FailureKind[] = [];
  /** Runs while an answer is on its way. */
  duringLoad = () => {};

  async load() {
    this.#failIfAsked();
    const answer = this.stored;
    this.duringLoad();
    return answer;
  }
  async currentRevision() {
    this.#failIfAsked();
    return this.stored.revision;
  }
  async save({ baseRevision, document }: CollectionEdit) {
    this.#failIfAsked();
    if (baseRevision !== this.stored.revision) throw new ServerFailure(FAILURE.conflict, "Changed elsewhere");
    this.stored = { revision: baseRevision + 1, document };
    return this.stored.revision;
  }
  #failIfAsked() {
    const kind = this.nextFailures.shift();
    if (kind) throw new ServerFailure(kind, "Asked to fail");
  }
}

export class FakeDrafts implements DraftStore {
  readonly kept = new Map<string, CollectionEdit>();
  find = (memberId: string) => this.kept.get(memberId);
  keep = (memberId: string, edit: CollectionEdit) => void this.kept.set(memberId, edit);
  clear = (memberId: string) => void this.kept.delete(memberId);
}

/** Time passes only when a test says so. */
export class FakeTimer implements Timer {
  #waiting: (() => void)[] = [];
  after(_milliseconds: number, action: () => void) {
    this.#waiting.push(action);
    return () => void (this.#waiting = this.#waiting.filter((other) => other !== action));
  }
  async ring() {
    const due = this.#waiting;
    this.#waiting = [];
    due.forEach((action) => action());
    await settled();
  }
}

/** Lets every promise already under way finish. */
export const settled = () => new Promise((resolve) => setTimeout(resolve));

export class RecordingListener implements SyncListener {
  readonly states: string[] = [];
  readonly shown: CollectionDocument[] = [];
  overwrites = 0;
  sessionsEnded = 0;
  changeState = (state: string) => void this.states.push(state);
  show = (document: CollectionDocument) => void this.shown.push(document);
  reportOverwrite = () => void this.overwrites++;
  endSession = () => void this.sessionsEnded++;
}
