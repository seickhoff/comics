import { REFUSAL, Refusal } from "../../shared/domain/refusal.ts";

/** The web app's own JSON document. The server only needs to know that it holds comics. */
export interface CollectionDocument {
  readonly comics: readonly unknown[];
  /** Goes up when the app starts saving something that its older versions would lose. */
  readonly format?: unknown;
}

/** What the app saved before it numbered its formats. */
const FIRST_FORMAT = 1;

export interface StoredCollection {
  /** Goes up by one on every save. */
  readonly revision: number;
  /** Absent until the first save. */
  readonly document?: CollectionDocument;
}

export const NEVER_SAVED: StoredCollection = { revision: 0 };

/** An older version of the app drops whatever it cannot read, so it must not save over a newer format. */
export function refuseOlderFormat(document: CollectionDocument, current: StoredCollection): void {
  if (formatOf(document) < formatOf(current.document)) {
    throw new Refusal(REFUSAL.conflict, "This is an older version of the app. Close it, then open it again.");
  }
}

function formatOf(document: CollectionDocument | undefined): number {
  const format = document?.format;
  return Number.isInteger(format) ? (format as number) : FIRST_FORMAT;
}

/** An out-of-date device must not undo newer edits. */
export function refuseOutdated(baseRevision: number, currentRevision: number): void {
  if (baseRevision !== currentRevision) {
    throw new Refusal(REFUSAL.conflict, "This collection was changed on another device.");
  }
}
